import nodemailer from "nodemailer";

export interface ViewingRequestPayload {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  message?: string;
  residence?: string;
}

export interface EmailSendResult {
  notificationMessageId: string;
  confirmationEnabled: boolean;
  confirmationSent: boolean;
  confirmationMessageId?: string;
  confirmationError?: string;
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sanitizeHeaderText(input: string): string {
  return input.replace(/[\r\n\t]+/g, " ").trim();
}

export function formatSafeSmtpError(err: unknown): string {
  if (!err || typeof err !== "object") {
    return "Unknown SMTP error";
  }
  const e = err as {
    code?: unknown;
    responseCode?: unknown;
    command?: unknown;
    message?: unknown;
  };
  const parts: string[] = [];
  if (typeof e.code === "string" && e.code) parts.push(`code=${e.code}`);
  if (typeof e.responseCode === "number") parts.push(`responseCode=${e.responseCode}`);
  if (typeof e.command === "string" && e.command) parts.push(`command=${e.command}`);
  if (typeof e.message === "string" && e.message) {
    // Redact any email addresses to avoid leaking PII into server logs
    const redacted = e.message.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]");
    parts.push(`message="${redacted}"`);
  }
  return parts.length > 0 ? parts.join(" ") : "Unknown SMTP error";
}

export const REQUIRED_SMTP_ENV_VARS = ["SMTP_USER", "SMTP_PASS"] as const;

export function getMissingSmtpEnvVars(
  env: Record<string, string | undefined> = process.env
): string[] {
  return REQUIRED_SMTP_ENV_VARS.filter((key) => !env[key]?.trim());
}

export function isSmtpConfigured(): boolean {
  return getMissingSmtpEnvVars().length === 0;
}

export function isConfirmationEmailEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  const raw = env.SEND_CONFIRMATION_EMAIL?.trim().toLowerCase();
  if (!raw) return true;
  return !["false", "0", "no", "off"].includes(raw);
}

export function createTransporter() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureEnv ? secureEnv === "true" : port === 465;

  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!user || !pass) {
    throw new Error(
      "SMTP credentials are not configured. Set SMTP_USER and SMTP_PASS environment variables."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    pool: true,
    maxConnections: 1,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
    auth: { user, pass },
  });
}

function buildSalesNotificationHtml(payload: ViewingRequestPayload): string {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone);
  const safeDate = escapeHtml(payload.preferredDate);
  const safeResidence = payload.residence ? escapeHtml(payload.residence) : "General Portfolio Inquiry";
  const safeMessage = payload.message?.trim()
    ? escapeHtml(payload.message.trim()).replaceAll("\n", "<br />")
    : "<em>No additional notes provided.</em>";

  return `
    <div style="font-family: 'Georgia', serif; background-color: #f6f3ee; padding: 32px; color: #1c1917;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e0d6; padding: 36px;">
        <p style="font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #8c6d46; margin: 0 0 8px;">
          Aurelle Residences · Private Viewing Request
        </p>
        <h1 style="font-size: 24px; font-weight: 400; margin: 0 0 24px; color: #141210;">
          New Inquiry from ${safeName}
        </h1>
        <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2; color: #78716c; width: 150px;">Residence Interest</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2; font-weight: 600;">${safeResidence}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2; color: #78716c;">Preferred Date</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2;">${safeDate}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2; color: #78716c;">Email</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2;"><a href="mailto:${safeEmail}" style="color: #8c6d46;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2; color: #78716c;">Phone</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #efeae2;">${safePhone}</td>
          </tr>
        </table>
        <div style="margin-top: 24px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6;">
          <p style="color: #78716c; margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em;">Message</p>
          <div style="background: #faf8f5; border-left: 2px solid #b08d57; padding: 14px 16px;">
            ${safeMessage}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildVisitorConfirmationHtml(payload: ViewingRequestPayload): string {
  const safeName = escapeHtml(payload.name);
  const safeDate = escapeHtml(payload.preferredDate);
  const safeResidence = payload.residence ? escapeHtml(payload.residence) : "Aurelle Waterfront Residences";

  return `
    <div style="font-family: 'Georgia', serif; background-color: #11100f; padding: 36px 20px; color: #f5f2ec;">
      <div style="max-width: 600px; margin: 0 auto; background: #191715; border: 1px solid #2e2923; padding: 40px;">
        <p style="font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.28em; text-transform: uppercase; color: #c9a66b; margin: 0 0 12px;">
          AURELLE
        </p>
        <h1 style="font-size: 26px; font-weight: 400; margin: 0 0 18px; color: #ffffff;">
          Your Private Viewing Request is Received
        </h1>
        <p style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.7; color: #d6d0c7; margin: 0 0 24px;">
          Dear ${safeName},<br /><br />
          Thank you for your interest in <strong>Aurelle</strong>. Our Private Sales Director has received your request and will contact you shortly to confirm your appointment.
        </p>
        <div style="background: #12100e; border: 1px solid #2e2923; padding: 20px; font-family: Arial, sans-serif; font-size: 14px; margin-bottom: 24px;">
          <div style="margin-bottom: 10px;">
            <span style="color: #9e9589;">Selected Interest:</span>
            <strong style="color: #f5f2ec; margin-left: 6px;">${safeResidence}</strong>
          </div>
          <div>
            <span style="color: #9e9589;">Preferred Date:</span>
            <strong style="color: #f5f2ec; margin-left: 6px;">${safeDate}</strong>
          </div>
        </div>
        <p style="font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; color: #9e9589; margin: 0;">
          Aurelle Private Gallery · Harborfront Promenade<br />
          By private appointment daily, 10:00 – 19:00
        </p>
      </div>
    </div>
  `;
}

export async function sendViewingEmails(
  payload: ViewingRequestPayload,
  injectedTransporter?: ReturnType<typeof createTransporter>
): Promise<EmailSendResult> {
  const transporter = injectedTransporter ?? createTransporter();
  const ownsTransporter = !injectedTransporter;

  const smtpUser = process.env.SMTP_USER?.trim() || "";
  const salesEmail = process.env.SALES_EMAIL?.trim() || smtpUser;
  const fromName = sanitizeHeaderText(process.env.FROM_NAME || "Aurelle Private Gallery");
  const fromAddress = `"${fromName}" <${smtpUser}>`;

  const cleanName = sanitizeHeaderText(payload.name);
  const cleanEmail = sanitizeHeaderText(payload.email);
  const cleanPhone = sanitizeHeaderText(payload.phone);
  const cleanDate = sanitizeHeaderText(payload.preferredDate);
  const cleanResidence = payload.residence ? sanitizeHeaderText(payload.residence) : undefined;

  const normalizedPayload: ViewingRequestPayload = {
    ...payload,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    preferredDate: cleanDate,
    residence: cleanResidence,
  };

  try {
    const subjectResidence = cleanResidence ? ` — ${cleanResidence}` : "";
    const notification = await transporter.sendMail({
      from: fromAddress,
      to: salesEmail,
      replyTo: cleanEmail,
      subject: `Private Viewing Request: ${cleanName}${subjectResidence}`,
      text: [
        `New Private Viewing Request for Aurelle Residences`,
        `Name: ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Phone: ${cleanPhone}`,
        `Preferred Date: ${cleanDate}`,
        `Residence: ${cleanResidence || "General Portfolio Inquiry"}`,
        `Message: ${payload.message?.trim() || "None"}`,
      ].join("\n"),
      html: buildSalesNotificationHtml(normalizedPayload),
    });

    const confirmationEnabled = isConfirmationEmailEnabled();
    let confirmationSent = false;
    let confirmationMessageId: string | undefined;
    let confirmationError: string | undefined;

    if (confirmationEnabled) {
      try {
        const confirmation = await transporter.sendMail({
          from: fromAddress,
          to: cleanEmail,
          replyTo: salesEmail,
          subject: "Aurelle Residences — Private Viewing Request Confirmation",
          text: [
            `Dear ${cleanName},`,
            ``,
            `Thank you for your interest in Aurelle Residences.`,
            `We have received your private viewing request for ${cleanDate} (${cleanResidence || "General Portfolio"}).`,
            `Our Private Sales Director will be in touch shortly to confirm your appointment.`,
            ``,
            `Warm regards,`,
            `Aurelle Private Gallery`,
          ].join("\n"),
          html: buildVisitorConfirmationHtml(normalizedPayload),
        });

        const rejectedCount = Array.isArray(confirmation.rejected)
          ? confirmation.rejected.length
          : 0;
        const acceptedCount = Array.isArray(confirmation.accepted)
          ? confirmation.accepted.length
          : 1;

        if (rejectedCount > 0 || acceptedCount === 0) {
          confirmationError = `SMTP server rejected visitor confirmation recipient (rejected=${rejectedCount})`;
          console.error(`[SMTP] ${confirmationError}`);
        } else {
          confirmationSent = true;
          confirmationMessageId = confirmation.messageId;
        }
      } catch (err) {
        confirmationError = formatSafeSmtpError(err);
        console.error(
          `[SMTP] Visitor confirmation email failed (sales notification succeeded): ${confirmationError}`
        );
      }
    }

    return {
      notificationMessageId: notification.messageId,
      confirmationEnabled,
      confirmationSent,
      confirmationMessageId,
      confirmationError,
    };
  } finally {
    if (ownsTransporter && typeof transporter.close === "function") {
      transporter.close();
    }
  }
}
