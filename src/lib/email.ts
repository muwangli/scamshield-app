import "server-only";
import nodemailer from "nodemailer";

export type EmailConfigStatus = {
  configured: boolean;
  provider: "resend" | "sendgrid" | "smtp" | "none";
  from: string | null;
  hint: string;
  appUrl?: string | null;
  spamTips?: string[];
};

export function getEmailConfig(): EmailConfigStatus {
  const from =
    process.env.EMAIL_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    null;
  const appUrl =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    null;

  const spamTips: string[] = [];
  if (!appUrl || /localhost|127\.0\.0\.1/i.test(appUrl)) {
    spamTips.push(
      "Set APP_URL in Vercel to your https://….vercel.app URL so email links aren’t localhost (major spam trigger).",
    );
  }
  if (from?.toLowerCase().endsWith("@gmail.com")) {
    spamTips.push(
      "Ask recipients to open once and click “Not spam” / “Looks good” — Gmail learns from that.",
    );
  }

  const base = {
    from,
    appUrl,
    spamTips,
  };

  if (process.env.RESEND_API_KEY?.trim()) {
    return {
      ...base,
      configured: Boolean(from),
      provider: "resend",
      hint: from
        ? "Resend is configured."
        : "Set EMAIL_FROM to a verified Resend sender address.",
    };
  }

  if (process.env.SENDGRID_API_KEY?.trim()) {
    return {
      ...base,
      configured: Boolean(from),
      provider: "sendgrid",
      hint: from
        ? "SendGrid is configured."
        : "Set EMAIL_FROM to a verified SendGrid sender address.",
    };
  }

  if (process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim()) {
    return {
      ...base,
      configured: Boolean(from && process.env.SMTP_PASS),
      provider: "smtp",
      hint:
        from && process.env.SMTP_PASS
          ? `SMTP (${process.env.SMTP_HOST}) ready.`
          : "Set SMTP_PASS and EMAIL_FROM to enable SMTP delivery.",
    };
  }

  return {
    ...base,
    configured: false,
    provider: "none",
    hint: "Add SMTP or Resend/SendGrid credentials in environment variables.",
  };
}

function cleanSubject(raw: string): string {
  return raw
    .replace(/\[TRAINING\]\s*/gi, "")
    .replace(/\b(scam|phishing|training|sandbox|fake|urgent|immediately|act now)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[:\-\s]+/, "")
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

  // Minimal headers — custom X-Mailer / bulk markers hurt inbox placement.
  const headers: Record<string, string> = {
    "X-Entity-Ref-ID": `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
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
          tracking_settings: {
            click_tracking: { enable: false, enable_text: false },
            open_tracking: { enable: false },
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
      priority: "normal",
      // Disable nodemailer tracking-like behavior; keep simple multipart alternative
      alternatives: undefined,
    });

    return { ok: true, provider: "smtp", id: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    return { ok: false, error: message };
  }
}
