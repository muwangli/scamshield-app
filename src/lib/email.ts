import "server-only";
import nodemailer from "nodemailer";

export type EmailConfigStatus = {
  configured: boolean;
  provider: "resend" | "sendgrid" | "smtp" | "none";
  from: string | null;
  hint: string;
};

export function getEmailConfig(): EmailConfigStatus {
  const from =
    process.env.EMAIL_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    null;

  if (process.env.RESEND_API_KEY?.trim()) {
    return {
      configured: Boolean(from),
      provider: "resend",
      from,
      hint: from
        ? "Resend is configured. Email campaigns will send to real inboxes."
        : "Set EMAIL_FROM to a verified Resend sender address.",
    };
  }

  if (process.env.SENDGRID_API_KEY?.trim()) {
    return {
      configured: Boolean(from),
      provider: "sendgrid",
      from,
      hint: from
        ? "SendGrid is configured. Email campaigns will send to real inboxes."
        : "Set EMAIL_FROM to a verified SendGrid sender address.",
    };
  }

  if (process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim()) {
    return {
      configured: Boolean(from && process.env.SMTP_PASS),
      provider: "smtp",
      from,
      hint:
        from && process.env.SMTP_PASS
          ? `SMTP (${process.env.SMTP_HOST}) is configured for real delivery.`
          : "Set SMTP_PASS and EMAIL_FROM to enable SMTP delivery.",
    };
  }

  return {
    configured: false,
    provider: "none",
    from: null,
    hint: "Add RESEND_API_KEY, SENDGRID_API_KEY, or SMTP_* vars in .env.local to send real email.",
  };
}

function cleanSubject(raw: string): string {
  return raw
    .replace(/\[TRAINING\]\s*/gi, "")
    .replace(/\b(scam|phishing|training|sandbox|fake)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export async function sendTrainingEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  fromAddress: string;
  fromName: string;
}): Promise<{ ok: true; provider: string; id?: string } | { ok: false; error: string }> {
  const config = getEmailConfig();
  if (!config.configured || !config.from) {
    return { ok: false, error: config.hint };
  }

  const fromEmail = config.from;
  const fromName = params.fromName.replace(/["\r\n]/g, "").slice(0, 70);
  const subject = cleanSubject(params.subject);
  const text = params.text;
  const html = params.html;

  // Shared headers that look more like normal 1:1 mail (helps inbox placement a bit).
  const headers: Record<string, string> = {
    "X-Mailer": "ScamShield",
    "X-Priority": "3",
    Importance: "Normal",
  };

  try {
    if (config.provider === "resend") {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `${fromName} <${fromEmail}>`,
          to: [params.to],
          subject,
          text,
          html,
          reply_to: fromEmail,
          headers,
        }),
      });
      const data = (await res.json()) as { id?: string; message?: string };
      if (!res.ok) {
        return { ok: false, error: data.message ?? `Resend error (${res.status})` };
      }
      return { ok: true, provider: "resend", id: data.id };
    }

    if (config.provider === "sendgrid") {
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: params.to }] }],
          from: { email: fromEmail, name: fromName },
          reply_to: { email: fromEmail, name: fromName },
          subject,
          content: [
            { type: "text/plain", value: text },
            { type: "text/html", value: html },
          ],
          headers: Object.entries(headers).map(([key, value]) => ({ key, value })),
          mail_settings: {
            sandbox_mode: { enable: false },
          },
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        return { ok: false, error: body || `SendGrid error (${res.status})` };
      }
      return { ok: true, provider: "sendgrid" };
    }

    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
      },
      tls: { minVersion: "TLSv1.2" },
    });

    const info = await transporter.sendMail({
      from: { name: fromName, address: fromEmail },
      to: params.to,
      subject,
      text,
      html,
      replyTo: fromEmail,
      headers,
      // Avoid bulk/spam-like envelope behavior
      priority: "normal",
    });

    return { ok: true, provider: "smtp", id: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    return { ok: false, error: message };
  }
}
