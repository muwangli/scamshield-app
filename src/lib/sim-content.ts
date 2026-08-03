import type { Template } from "./types";

export type LandingKind = "bank" | "package" | "it" | "sms" | "generic";

export function landingKindFor(template: Template): LandingKind {
  if (template.id.includes("bank")) return "bank";
  if (template.id.includes("package")) return "package";
  if (template.id.includes("account") || template.id.includes("locked")) return "it";
  if (template.channel === "sms") return "sms";
  return "generic";
}

export function displayFrom(template: Template): { name: string; email: string } {
  switch (landingKindFor(template)) {
    case "bank":
      return { name: "Apex National", email: "alerts@apex-national.com" };
    case "package":
      return { name: "SwiftParcel", email: "noreply@swiftparcel.com" };
    case "it":
      return { name: "IT Security", email: "security@company.com" };
    default:
      return { name: "Account Services", email: "noreply@accounts.com" };
  }
}

/**
 * From display for SMTP. Brand names on @gmail.com look forged → Spam.
 * Use calm notification names that still feel like the right kind of message.
 */
export function smtpFriendlyFromName(
  template: Template,
  fromEmail: string,
): string {
  const isGmail = fromEmail.toLowerCase().endsWith("@gmail.com");
  if (!isGmail) return displayFrom(template).name;

  switch (landingKindFor(template)) {
    case "bank":
      return "Account Alerts";
    case "package":
      return "Shipping Updates";
    case "it":
      return "Workspace Alerts";
    default:
      return "Notifications";
  }
}

export function renderPlainTextEmail(params: {
  template: Template;
  trackingUrl: string;
  memberName?: string;
}): string {
  const kind = landingKindFor(params.template);
  const first = params.memberName?.split(" ")[0] || "there";
  const link = params.trackingUrl;
  const when = fakeTime();
  const ref = refNum();

  if (kind === "bank") {
    return [
      `Hi ${first},`,
      "",
      "Here's a quick summary of a recent sign-in on your account:",
      "",
      `Time: ${when}`,
      "Approx. location: Dallas, TX",
      "Browser: Chrome on Windows",
      "",
      "If this was you, you can disregard this email.",
      "If you don't recognize it, open the details page below:",
      link,
      "",
      `Ref ${ref}`,
      "",
      "Thanks,",
      "Account support",
    ].join("\n");
  }

  if (kind === "package") {
    return [
      `Hi ${first},`,
      "",
      `We have an update for shipment SP${ref}.`,
      "The carrier couldn't complete delivery and needs a quick address confirmation.",
      "",
      "View the delivery update:",
      link,
      "",
      "SwiftParcel support",
    ].join("\n");
  }

  return [
    `Hi ${first},`,
    "",
    "We noticed a few unsuccessful sign-in attempts on your workspace account,",
    "so we paused access as a precaution.",
    "",
    "You can review the activity and restore access here:",
    link,
    "",
    "IT support",
  ].join("\n");
}

/** Realistic HTML: calm, corporate, low spam-trigger language. */
export function renderPhishingEmailHtml(params: {
  template: Template;
  textBody: string;
  trackingUrl: string;
  memberName?: string;
}): string {
  const kind = landingKindFor(params.template);
  const first = escape(params.memberName?.split(" ")[0] || "there");
  const cta = escapeAttr(params.trackingUrl);
  const when = escape(fakeTime());
  const ref = refNum();
  const hostLabel = safeHostLabel(params.trackingUrl);

  if (kind === "bank") {
    return wrapEmail(
      `
      <tr><td style="padding:32px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <div style="font-size:13px;font-weight:600;letter-spacing:0.04em;color:#6b7280;text-transform:uppercase;">Account notice</div>
        <h1 style="margin:10px 0 0;font-size:22px;line-height:1.3;color:#111827;font-weight:700;">New sign-in on your account</h1>
      </td></tr>
      <tr><td style="padding:8px 32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#374151;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 16px;">Hi ${first},</p>
        <p style="margin:0 0 16px;">We wanted to let you know about a recent sign-in. If this was you, no further action is needed.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
          <tr><td style="padding:16px 18px;font-size:14px;color:#374151;">
            <div style="margin-bottom:8px;"><span style="color:#6b7280;">When</span><br/><strong>${when}</strong></div>
            <div style="margin-bottom:8px;"><span style="color:#6b7280;">Location</span><br/><strong>Dallas, TX area</strong></div>
            <div><span style="color:#6b7280;">Device</span><br/><strong>Chrome · Windows</strong></div>
          </td></tr>
        </table>
        <p style="margin:0 0 20px;">If you don't recognize this activity, review the details and next steps:</p>
        ${primaryButton(cta, "View sign-in details")}
        <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;line-height:1.5;">
          Link opens: ${escape(hostLabel)}<br/>
          Reference ${ref}
        </p>
      </td></tr>
      `,
      "This message was sent regarding your online account activity.",
    );
  }

  if (kind === "package") {
    return wrapEmail(
      `
      <tr><td style="padding:32px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <div style="font-size:13px;font-weight:600;letter-spacing:0.04em;color:#6b7280;text-transform:uppercase;">Shipment update</div>
        <h1 style="margin:10px 0 0;font-size:22px;line-height:1.3;color:#111827;font-weight:700;">Delivery needs a quick confirmation</h1>
      </td></tr>
      <tr><td style="padding:8px 32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#374151;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 16px;">Hi ${first},</p>
        <p style="margin:0 0 16px;">Your package <strong>SP${ref}</strong> couldn't be completed today. Confirming the address usually clears this within a few hours.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
          <tr>
            <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;">
              <span style="color:#6b7280;">Status</span><br/><strong>Awaiting address confirmation</strong>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 16px;font-size:14px;">
              <span style="color:#6b7280;">Next step</span><br/><strong>Confirm delivery details online</strong>
            </td>
          </tr>
        </table>
        ${primaryButton(cta, "Open delivery update")}
        <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">Tracking SP${ref} · ${escape(hostLabel)}</p>
      </td></tr>
      `,
      "Shipment notifications are sent when a delivery exception is recorded.",
    );
  }

  return wrapEmail(
    `
    <tr><td style="padding:32px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="font-size:13px;font-weight:600;letter-spacing:0.04em;color:#6b7280;text-transform:uppercase;">Workspace</div>
      <h1 style="margin:10px 0 0;font-size:22px;line-height:1.3;color:#111827;font-weight:700;">Please review a recent sign-in attempt</h1>
    </td></tr>
    <tr><td style="padding:8px 32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#374151;font-size:15px;line-height:1.6;">
      <p style="margin:0 0 16px;">Hi ${first},</p>
      <p style="margin:0 0 16px;">We temporarily paused sign-in on your workspace account after a few unsuccessful attempts. This is a precaution and can be reviewed in under a minute.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
        <tr><td style="padding:16px 18px;font-size:14px;color:#374151;">
          <div style="margin-bottom:8px;"><span style="color:#6b7280;">Account</span><br/><strong>${escape(params.memberName || "you@company.com")}</strong></div>
          <div><span style="color:#6b7280;">Reason</span><br/><strong>Repeated unsuccessful sign-in</strong></div>
        </td></tr>
      </table>
      ${primaryButton(cta, "Review and continue")}
      <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">${escape(hostLabel)}</p>
    </td></tr>
    `,
    "You received this because security checks were triggered on your workspace account.",
  );
}

function primaryButton(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 8px;"><tr>
    <td style="background:#111827;border-radius:8px;">
      <a href="${href}" style="display:inline-block;padding:12px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${escape(label)}</a>
    </td>
  </tr></table>`;
}

function wrapEmail(rows: string, footer: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta name="color-scheme" content="light"/>
  <meta name="supported-color-schemes" content="light"/>
  <title>Notification</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
        ${rows}
        <tr><td style="padding:8px 32px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.5;color:#9ca3af;border-top:1px solid #f3f4f6;">
          ${escape(footer)}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function safeHostLabel(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "your secure link";
  }
}

function escape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value: string): string {
  return escape(value).replaceAll("'", "&#39;");
}

function fakeTime(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - 12);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function refNum(): string {
  return String(Math.floor(100000 + Math.random() * 899999));
}

export function realisticCallScript(memberName?: string): string {
  const first = memberName?.split(" ")[0] || "there";
  return (
    `Hi ${first}, sorry to call out of the blue. This is Alex with device security. ` +
    `I'm seeing a remote connection attempt on a computer registered to your email, and it looks active right now. ` +
    `I can stay on the line and walk you through closing it before anything important gets accessed. ` +
    `Are you in front of your computer?`
  );
}

export function realisticSmsBody(trackingUrl: string, memberName?: string): string {
  const first = memberName?.split(" ")[0] || "there";
  return (
    `Hey ${first}, it's Alex — stuck in meetings. Can you handle that vendor invoice today? ` +
    `Details are here when you get a sec: ${trackingUrl}`
  );
}
