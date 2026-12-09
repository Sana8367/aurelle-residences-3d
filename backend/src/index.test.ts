import { describe, expect, test } from "bun:test";
import nodemailer from "nodemailer";
import { createApp } from "./index";
import {
  escapeHtml,
  formatSafeSmtpError,
  getMissingSmtpEnvVars,
  isConfirmationEmailEnabled,
  sanitizeHeaderText,
  sendViewingEmails,
} from "./email";
import { parseEnvContent } from "./env";

describe("Aurelle Elysia Backend", () => {
  test("GET /health returns ok status and security headers", async () => {
    const app = createApp({ smtpReady: () => false });
    const res = await app.handle(new Request("http://localhost/health"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    const json = (await res.json()) as Record<string, unknown>;
    expect(json.status).toBe("ok");
    expect(json.service).toBe("aurelle-backend");
    expect(json.smtpConfigured).toBe(false);
  });

  test("POST /api/contact validates required schema fields (email/length)", async () => {
    const app = createApp({ smtpReady: () => true });
    const res = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "A", email: "not-an-email" }),
      })
    );
    expect(res.status).toBe(422);
  });

  test("POST /api/contact rejects invalid phone and invalid calendar date", async () => {
    const app = createApp({ smtpReady: () => true });

    const badPhoneRes = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.1" },
        body: JSON.stringify({
          name: "Elena Vance",
          email: "elena@example.com",
          phone: "     ",
          preferredDate: "2026-12-20",
        }),
      })
    );
    expect(badPhoneRes.status).toBe(400);

    const badDateRes = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.2" },
        body: JSON.stringify({
          name: "Elena Vance",
          email: "elena@example.com",
          phone: "+1 555 234 5678",
          preferredDate: "2026-02-31",
        }),
      })
    );
    expect(badDateRes.status).toBe(400);
  });

  test("POST /api/contact silently ignores honeypot bot submissions", async () => {
    let mailerCalled = false;
    const app = createApp({
      smtpReady: () => true,
      mailer: async () => {
        mailerCalled = true;
        return {
          notificationMessageId: "n",
          confirmationEnabled: true,
          confirmationSent: true,
        };
      },
    });

    const res = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.2.1" },
        body: JSON.stringify({
          name: "Bot User",
          email: "bot@example.com",
          phone: "+1 555 000 1111",
          preferredDate: "2026-12-22",
          website: "https://spam.example.com",
        }),
      })
    );
    expect(res.status).toBe(200);
    expect(mailerCalled).toBe(false);
  });

  test("POST /api/contact enforces per-IP rate limiting", async () => {
    const app = createApp({
      smtpReady: () => true,
      mailer: async () => ({
        notificationMessageId: "n",
        confirmationEnabled: true,
        confirmationSent: true,
      }),
    });

    const payload = JSON.stringify({
      name: "Rate Test",
      email: "rate@example.com",
      phone: "+1 555 123 4567",
      preferredDate: "2026-12-25",
    });

    for (let i = 0; i < 8; i++) {
      const okRes = await app.handle(
        new Request("http://localhost/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.9.9" },
          body: payload,
        })
      );
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.9.9" },
        body: payload,
      })
    );
    expect(limitedRes.status).toBe(429);
  });

  test("POST /api/contact returns 503 when SMTP is unconfigured", async () => {
    const app = createApp({ smtpReady: () => false });
    const res = await app.handle(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({
          name: "Elena Vance",
          email: "elena@example.com",
          phone: "+1 555 014 8822",
          preferredDate: "2026-12-20",
          message: "Interested in a corner residence.",
        }),
      })
    );
    expect(res.status).toBe(503);
  });

  test("POST /api/contact dispatches sales + confirmation emails over real SMTP transport", async () => {
    const receivedMessages: Array<{ recipients: string[]; rawData: string }> = [];
    let currentEnvelope: { recipients: string[]; dataMode: boolean; chunks: string[] } | null = null;

    const smtpServer = Bun.listen({
      hostname: "127.0.0.1",
      port: 0,
      socket: {
        open(socket) {
          currentEnvelope = { recipients: [], dataMode: false, chunks: [] };
          socket.write("220 localhost ESMTP AurelleTest\r\n");
        },
        data(socket, data) {
          if (!currentEnvelope) return;
          const text = new TextDecoder().decode(data);
          if (currentEnvelope.dataMode) {
            currentEnvelope.chunks.push(text);
            const full = currentEnvelope.chunks.join("");
            if (full.includes("\r\n.\r\n")) {
              currentEnvelope.dataMode = false;
              receivedMessages.push({
                recipients: [...currentEnvelope.recipients],
                rawData: full,
              });
              currentEnvelope.recipients = [];
              currentEnvelope.chunks = [];
              socket.write("250 2.0.0 OK queued\r\n");
            }
            return;
          }

          for (const line of text.split(/\r?\n/)) {
            if (!line) continue;
            const upper = line.toUpperCase();
            if (upper.startsWith("EHLO") || upper.startsWith("HELO")) {
              socket.write("250-localhost\r\n250 OK\r\n");
            } else if (upper.startsWith("MAIL FROM:")) {
              socket.write("250 2.1.0 Ok\r\n");
            } else if (upper.startsWith("RCPT TO:")) {
              currentEnvelope.recipients.push(line.slice(8).trim());
              socket.write("250 2.1.5 Ok\r\n");
            } else if (upper === "DATA") {
              currentEnvelope.dataMode = true;
              socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
            } else if (upper === "QUIT") {
              socket.write("221 Bye\r\n");
              socket.end();
            } else {
              socket.write("250 OK\r\n");
            }
          }
        },
      },
    });

    const prevUser = process.env.SMTP_USER;
    const prevSales = process.env.SALES_EMAIL;
    const prevConfirm = process.env.SEND_CONFIRMATION_EMAIL;
    process.env.SMTP_USER = "gallery@aurelle.test";
    process.env.SALES_EMAIL = "sales@aurelle.test";
    process.env.SEND_CONFIRMATION_EMAIL = "true";

    try {
      const transporter = nodemailer.createTransport({
        host: "127.0.0.1",
        port: smtpServer.port,
        secure: false,
        pool: true,
        maxConnections: 1,
        ignoreTLS: true,
      });

      const app = createApp({
        smtpReady: () => true,
        mailer: (payload) => sendViewingEmails(payload, transporter),
      });

      const res = await app.handle(
        new Request("http://localhost/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
          body: JSON.stringify({
            name: "Marcus <Sterling>",
            email: "marcus@example.com",
            phone: "+1 555 299 1144",
            preferredDate: "2026-12-22",
            residence: "East Tower · Level 12 · Unit 12A",
            message: "Looking forward to touring <script>alert(1)</script>.",
          }),
        })
      );

      transporter.close();

      expect(res.status).toBe(200);
      const json = (await res.json()) as Record<string, unknown>;
      expect(json.success).toBe(true);
      expect(json.confirmationSent).toBe(true);
      expect(receivedMessages.length).toBe(2);
      expect(receivedMessages[0]!.recipients[0]).toContain("sales@aurelle.test");
      expect(receivedMessages[0]!.rawData).toContain("East Tower");
      expect(receivedMessages[0]!.rawData).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
      expect(receivedMessages[1]!.recipients[0]).toContain("marcus@example.com");
      expect(receivedMessages[1]!.rawData).toContain("Dear Marcus &lt;Sterling&gt;");
      expect(receivedMessages[1]!.rawData).toContain("2026-12-22");
    } finally {
      smtpServer.stop(true);
      process.env.SMTP_USER = prevUser;
      process.env.SALES_EMAIL = prevSales;
      process.env.SEND_CONFIRMATION_EMAIL = prevConfirm;
    }
  });

  test("sendViewingEmails preserves sales notification and logs safe error when confirmation fails", async () => {
    const prevUser = process.env.SMTP_USER;
    const prevSales = process.env.SALES_EMAIL;
    const prevConfirm = process.env.SEND_CONFIRMATION_EMAIL;
    process.env.SMTP_USER = "gallery@aurelle.test";
    process.env.SALES_EMAIL = "sales@aurelle.test";
    process.env.SEND_CONFIRMATION_EMAIL = "true";

    let callCount = 0;
    const fakeTransporter = {
      sendMail: async () => {
        callCount += 1;
        if (callCount === 1) {
          return { messageId: "notif-ok", accepted: ["sales@aurelle.test"], rejected: [] };
        }
        const err = Object.assign(new Error("550 5.1.1 User unknown <visitor@example.com>"), {
          code: "EENVELOPE",
          responseCode: 550,
          command: "RCPT TO",
        });
        throw err;
      },
      close: () => {},
    } as unknown as ReturnType<typeof nodemailer.createTransport>;

    try {
      const result = await sendViewingEmails(
        {
          name: "Visitor Test",
          email: "visitor@example.com",
          phone: "+1 555 222 3333",
          preferredDate: "2026-12-28",
        },
        fakeTransporter
      );

      expect(result.notificationMessageId).toBe("notif-ok");
      expect(result.confirmationEnabled).toBe(true);
      expect(result.confirmationSent).toBe(false);
      expect(result.confirmationError).toContain("code=EENVELOPE");
      expect(result.confirmationError).toContain("[redacted-email]");
      expect(result.confirmationError).not.toContain("visitor@example.com");
    } finally {
      process.env.SMTP_USER = prevUser;
      process.env.SALES_EMAIL = prevSales;
      process.env.SEND_CONFIRMATION_EMAIL = prevConfirm;
    }
  });

  test("isConfirmationEmailEnabled and formatSafeSmtpError behave safely", () => {
    expect(isConfirmationEmailEnabled({ SEND_CONFIRMATION_EMAIL: "true" })).toBe(true);
    expect(isConfirmationEmailEnabled({ SEND_CONFIRMATION_EMAIL: " TRUE " })).toBe(true);
    expect(isConfirmationEmailEnabled({ SEND_CONFIRMATION_EMAIL: undefined })).toBe(true);
    expect(isConfirmationEmailEnabled({ SEND_CONFIRMATION_EMAIL: "false" })).toBe(false);
    expect(isConfirmationEmailEnabled({ SEND_CONFIRMATION_EMAIL: "0" })).toBe(false);

    const safe = formatSafeSmtpError({
      code: "EAUTH",
      responseCode: 535,
      message: "Auth failed for secret@gmail.com",
    });
    expect(safe).toContain("code=EAUTH");
    expect(safe).toContain("[redacted-email]");
    expect(safe).not.toContain("secret@gmail.com");
  });

  test("escapeHtml and sanitizeHeaderText neutralize special HTML and CRLF characters", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(sanitizeHeaderText("Elena\r\nBcc: evil@attacker.com")).toBe(
      "Elena Bcc: evil@attacker.com"
    );
  });

  test("parseEnvContent handles UTF-8 BOM, comments, and quoted values without exposing secrets", () => {
    const parsed = parseEnvContent('\uFEFF# comment\nSMTP_USER="user@example.com"\nSMTP_PASS=\'abcd efgh ijkl mnop\'\n');
    expect(parsed.SMTP_USER).toBe("user@example.com");
    expect(parsed.SMTP_PASS).toBe("abcd efgh ijkl mnop");
  });

  test("getMissingSmtpEnvVars reports missing variable names without values", () => {
    expect(getMissingSmtpEnvVars({ SMTP_USER: "a@b.com", SMTP_PASS: "" })).toEqual(["SMTP_PASS"]);
    expect(getMissingSmtpEnvVars({})).toEqual(["SMTP_USER", "SMTP_PASS"]);
    expect(getMissingSmtpEnvVars({ SMTP_USER: "a@b.com", SMTP_PASS: "secret" })).toEqual([]);
  });
});
