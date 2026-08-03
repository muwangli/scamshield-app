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

/** Soften From display when sending through personal Gmail (mismatched brand = spam). */
export function smtpFriendlyFromName(
  template: Template,
  fromEmail: string,
): string {
  const persona = displayFrom(template).name;
  if (!fromEmail.toLowerCase().endsWith("@gmail.com")) return persona;
  // Gmail won't look like a bank domain — use a believable notification label instead.
  switch (landingKindFor(template)) {
    case "bank":
      return "Account Security";
    case "package":
      return "Delivery Updates";
    case "it":
      return "IT Helpdesk";
    default:
      return "Account Notice";
  }
}

export function renderPlainTextEmail(params: {
  template: Template;
  trackingUrl: string;
  memberName?: string;
}): string {
  const kind = landingKindFor(params.template);
  const first = params.memberName?.split(" ")[0] || "Customer";
  const link = params.trackingUrl;

  if (kind === "bank") {
    return [
      `Dear ${first},`,
      "",
      `We noticed a sign-in to your online banking from a device we don't recognize (${fakeTime()}, Dallas, TX).`,
      "",
      "If this was you, you can ignore this message.",
      "If it wasn't, review the activity here:",
      link,
      "",
      `Reference: AN-${refNum()}`,
      "",
      "Apex National",
      "Member Support",
    ].join("\n");
  }

  if (kind === "package") {
    return [
      `Hi ${first},`,
      "",
      `We couldn't deliver package #SP${refNum()} today.`,
      "Please confirm your address to reschedule delivery:",
      link,
      "",
      "SwiftParcel Delivery Support",
    ].join("\n");
  }

  return [
    `Hello ${first},`,
    "",
    "Your workspace account was temporarily locked after several failed sign-in attempts.",
    "Restore access by verifying your identity:",
    link,
    "",
    "IT Security Desk",
  ].join("\n");
}

/** High-fidelity HTML (fictional brands only). Table layout = better inbox rendering. */
export function renderPhishingEmailHtml(params: {
  template: Template;
  textBody: string;
  trackingUrl: string;
  memberName?: string;
}): string {
  const kind = landingKindFor(params.template);
  const first = escape(params.memberName?.split(" ")[0] || "Customer");
  const cta = escapeAttr(params.trackingUrl);
  const when = escape(fakeTime());
  const ref = refNum();

  if (kind === "bank") {
    return wrapEmail(`
      <tr><td style="background:#0b1f3a;padding:22px 28px;">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#ffffff;">Apex National</div>
        <div style="font-family:Arial,sans-serif;font-size:12px;color:#b8c7d9;margin-top:4px;">Online Banking</div>
      </td></tr>
      <tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:#222222;font-size:15px;line-height:1.55;">
        <p style="margin:0 0 14px;">Dear ${first},</p>
        <p style="margin:0 0 14px;">We noticed a sign-in to your online banking from a device we don't recognize.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;border-radius:8px;margin:0 0 20px;">
          <tr><td style="padding:14px 16px;font-size:13px;color:#444;">
            <strong>When:</strong> ${when}<br/>
            <strong>Location:</strong> Dallas, TX<br/>
            <strong>Device:</strong> Chrome on Windows
          </td></tr>
        </table>
        <p style="margin:0 0 18px;">If this was you, no action is needed. If you don't recognize this activity, review it below.</p>
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:#0b1f3a;border-radius:6px;">
            <a href="${cta}" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Review activity</a>
          </td>
        </tr></table>
        <p style="margin:22px 0 0;font-size:12px;color:#777;">Reference AN-${ref}</p>
        <p style="margin:16px 0 0;font-size:12px;color:#999;line-height:1.45;">Apex National Member Support · This message relates to your online banking profile.</p>
      </td></tr>
    `);
  }

  if (kind === "package") {
    return wrapEmail(`
      <tr><td style="background:#1a1a1a;padding:20px 28px;">
        <div style="font-family:Arial,sans-serif;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:0.5px;">SwiftParcel</div>
      </td></tr>
      <tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:#222;font-size:15px;line-height:1.55;">
        <p style="margin:0 0 12px;">Hi ${first},</p>
        <p style="margin:0 0 14px;">Your carrier attempted a delivery today, but the package couldn't be left at the address on file.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6e6e6;border-radius:8px;margin:0 0 20px;">
          <tr><td style="padding:12px 14px;border-bottom:1px solid #e6e6e6;font-size:13px;"><span style="color:#888;">Tracking</span><br/><strong>SP${ref}</strong></td></tr>
          <tr><td style="padding:12px 14px;font-size:13px;"><span style="color:#888;">Status</span><br/><strong>Held at local facility</strong></td></tr>
        </table>
        <p style="margin:0 0 18px;">Confirm your delivery details to release the package:</p>
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:#111111;border-radius:6px;">
            <a href="${cta}" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Confirm delivery details</a>
          </td>
        </tr></table>
        <p style="margin:20px 0 0;font-size:12px;color:#999;">SwiftParcel Delivery Support</p>
      </td></tr>
    `);
  }

  return wrapEmail(`
    <tr><td style="background:#111827;padding:20px 28px;">
      <div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#94a3b8;">Workspace Security</div>
      <div style="font-family:Arial,sans-serif;font-size:18px;font-weight:700;color:#ffffff;margin-top:6px;">Sign-in verification needed</div>
    </td></tr>
    <tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:#1f2937;font-size:15px;line-height:1.55;">
      <p style="margin:0 0 14px;">Hello ${first},</p>
      <p style="margin:0 0 14px;">We locked your workspace account after several unsuccessful sign-in attempts. Please verify it's you so we can restore access.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin:0 0 20px;">
        <tr><td style="padding:14px 16px;font-size:13px;color:#334155;">
          <strong>Account:</strong> ${escape(params.memberName || "you@company.com")}<br/>
          <strong>Reason:</strong> Unusual authentication pattern
        </td></tr>
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#2563eb;border-radius:6px;">
          <a href="${cta}" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Verify it's you</a>
        </td>
      </tr></table>
      <p style="margin:20px 0 0;font-size:12px;color:#94a3b8;">IT Security Desk · Automated notification</p>
    </td></tr>
  `);
}

function wrapEmail(rows: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/><title>Notification</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden;">
        ${rows}
      </table>
    </td></tr>
  </table>
</body>
</html>`;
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
    `Hello ${first}. This is Alex calling from device security support. ` +
    `We have detected unusual remote access activity on your computer and your accounts may already be compromised. ` +
    `I need you to stay on the line. Do not hang up. ` +
    `I can walk you through installing a support tool so we can remove the threat right now. ` +
    `If you leave this call, your banking and email access could be locked within the next few minutes. ` +
    `Please confirm you are at your computer and can follow my instructions.`
  );
}

export function realisticSmsBody(trackingUrl: string, memberName?: string): string {
  const first = memberName?.split(" ")[0] || "there";
  return (
    `Hi ${first} — it's Alex (CEO office). Need you to handle a confidential vendor payment before EOD. ` +
    `Can you take care of this now? ${trackingUrl}`
  );
}
