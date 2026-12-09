import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import {
  formatSafeSmtpError,
  getMissingSmtpEnvVars,
  isConfirmationEmailEnabled,
  isSmtpConfigured,
  sendViewingEmails,
  type ViewingRequestPayload,
} from "./email";
import { loadBackendEnv } from "./env";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 8;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  if (rateBucket.size > 500) {
    for (const [key, val] of rateBucket.entries()) {
      if (now > val.resetAt) {
        rateBucket.delete(key);
      }
    }
  }
  const entry = rateBucket.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!/^[\d\s()+\-.]{6,40}$/.test(trimmed)) return false;
  const digitCount = trimmed.replace(/\D/g, "").length;
  return digitCount >= 6 && digitCount <= 18;
}

function isValidIsoDate(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().startsWith(trimmed);
}

function parseAllowedOrigins(): string[] | true {
  const raw = process.env.CORS_ORIGIN?.trim();
  if (!raw || raw === "*") {
    return true;
  }
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const ContactBodySchema = t.Object({
  name: t.String({ minLength: 2, maxLength: 120 }),
  email: t.String({ format: "email", maxLength: 180 }),
  phone: t.String({ minLength: 5, maxLength: 40 }),
  preferredDate: t.String({ minLength: 4, maxLength: 40 }),
  message: t.Optional(t.String({ maxLength: 2000 })),
  residence: t.Optional(t.String({ maxLength: 160 })),
  website: t.Optional(t.String({ maxLength: 100 })), // Honeypot field
});

export interface CreateAppOptions {
  mailer?: (payload: ViewingRequestPayload) => ReturnType<typeof sendViewingEmails>;
  smtpReady?: () => boolean;
}

export function createApp(options: CreateAppOptions = {}) {
  const mailer = options.mailer ?? sendViewingEmails;
  const smtpReady = options.smtpReady ?? isSmtpConfigured;

  return new Elysia()
    .onAfterHandle(({ set }) => {
      set.headers["x-content-type-options"] = "nosniff";
      set.headers["x-frame-options"] = "DENY";
      set.headers["referrer-policy"] = "no-referrer";
    })
    .use(
      cors({
        origin: parseAllowedOrigins(),
        methods: ["GET", "POST", "OPTIONS"],
        allowedHeaders: ["Content-Type"],
      })
    )
    .get("/health", () => ({
      status: "ok",
      service: "aurelle-backend",
      smtpConfigured: smtpReady(),
      timestamp: new Date().toISOString(),
    }))
    .post(
      "/api/contact",
      async ({ body, headers, set }) => {
        // Silently accept honeypot submissions to avoid tipping off bots
        if (body.website && body.website.trim().length > 0) {
          return {
            success: true,
            message: "Your private viewing request has been received.",
            confirmationSent: false,
          };
        }

        const trimmedName = body.name.trim();
        const trimmedEmail = body.email.trim();
        const trimmedPhone = body.phone.trim();
        const trimmedDate = body.preferredDate.trim();

        if (trimmedName.length < 2) {
          set.status = 400;
          return { success: false, error: "Please provide a valid full name." };
        }
        if (!isValidPhone(trimmedPhone)) {
          set.status = 400;
          return { success: false, error: "Please provide a valid phone number." };
        }
        if (!isValidIsoDate(trimmedDate)) {
          set.status = 400;
          return { success: false, error: "Please provide a valid preferred date (YYYY-MM-DD)." };
        }

        const clientIp =
          headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
          headers["x-real-ip"] ||
          "unknown";

        if (!checkRateLimit(clientIp)) {
          set.status = 429;
          return {
            success: false,
            error: "Too many requests. Please wait a minute before trying again.",
          };
        }

        if (!smtpReady()) {
          set.status = 503;
          return {
            success: false,
            error:
              "Email service is not configured on the server yet. Set SMTP_USER and SMTP_PASS environment variables.",
          };
        }

        try {
          const result = await mailer({
            name: trimmedName,
            email: trimmedEmail,
            phone: trimmedPhone,
            preferredDate: trimmedDate,
            message: body.message?.trim(),
            residence: body.residence?.trim(),
          });

          if (result.confirmationEnabled && !result.confirmationSent) {
            console.warn(
              `[Contact] Sales notification sent, but visitor confirmation failed (${result.confirmationError || "unknown reason"})`
            );
          } else {
            console.info(
              `[Contact] Viewing request processed (notificationSent=true, confirmationEnabled=${result.confirmationEnabled}, confirmationSent=${result.confirmationSent})`
            );
          }

          return {
            success: true,
            message: "Your private viewing request has been sent to our sales gallery.",
            confirmationSent: result.confirmationSent,
          };
        } catch (err) {
          console.error(`[Contact] SMTP dispatch error: ${formatSafeSmtpError(err)}`);
          set.status = 502;
          return {
            success: false,
            error:
              "Unable to send email via SMTP right now. Please verify SMTP credentials or try again later.",
          };
        }
      },
      {
        body: ContactBodySchema,
      }
    );
}

if (import.meta.main) {
  loadBackendEnv();
}

export const app = createApp();

if (import.meta.main) {
  const port = Number(process.env.PORT || 4000);
  const configured = isSmtpConfigured();
  const missingVars = getMissingSmtpEnvVars();

  app.listen(port);
  if (configured) {
    console.log(
      `Aurelle Elysia backend running on http://localhost:${port} (SMTP configured: true, confirmationEmailEnabled: ${isConfirmationEmailEnabled()})`
    );
  } else {
    console.log(
      `Aurelle Elysia backend running on http://localhost:${port} (SMTP configured: false; missing required vars: ${missingVars.join(", ")})`
    );
  }
}
