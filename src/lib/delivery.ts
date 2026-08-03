import { resolveAppOrigin } from "./app-url";
import { sendTrainingEmail } from "./email";
import {
  realisticCallScript,
  realisticSmsBody,
  renderPhishingEmailHtml,
  renderPlainTextEmail,
  smtpFriendlyFromName,
} from "./sim-content";
import {
  getTwilioConfig,
  placeTrainingCall,
  scriptToSpeech,
  sendTrainingSms,
} from "./twilio";
import type { Delivery, Member, Template, TemplateChannel } from "./types";

const SANDBOX = {
  emailDomain: "scamshield-test.com",
  smsFrom: "+15550199",
  callFrom: "+15550198",
};

export function sandboxFrom(channel: TemplateChannel): string {
  switch (channel) {
    case "email": {
      const configured =
        process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim();
      return configured || `alerts@${SANDBOX.emailDomain}`;
    }
    case "sms":
    case "call":
      return process.env.TWILIO_PHONE_NUMBER?.trim() || SANDBOX.callFrom;
  }
}

export type SendResult =
  | { ok: true; log: string }
  | { ok: false; log: string; error: string };

/** Deliver a simulation with high-fidelity channel content. */
export async function deliverSimulation(params: {
  member: Member;
  template: Template;
  delivery: Delivery;
  appOrigin: string;
}): Promise<SendResult> {
  const { member, template, delivery, appOrigin } = params;
  const origin = resolveAppOrigin(appOrigin);
  const simLink = `${origin}/sim/${delivery.trackToken}`;
  const callUrl = `${origin}/call/${delivery.trackToken}`;
  const revealLink = `${origin}/reveal/${delivery.trackToken}`;

  if (template.channel === "email") {
    const fromEmail =
      process.env.EMAIL_FROM?.trim() ||
      process.env.SMTP_USER?.trim() ||
      delivery.fromAddress;
    const fromName = smtpFriendlyFromName(template, fromEmail);
    const text = renderPlainTextEmail({
      template,
      trackingUrl: simLink,
      memberName: member.name,
    });
    const html = renderPhishingEmailHtml({
      template,
      textBody: text,
      trackingUrl: simLink,
      memberName: member.name,
    });
    const subject = (template.subject ?? template.title)
      .replace(/\[TRAINING\]\s*/gi, "")
      .replace(/\b(scam|phishing|training|sandbox|fake)\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[:\-\s]+/, "")
      .trim();

    const result = await sendTrainingEmail({
      to: member.email,
      subject,
      text,
      html,
      fromAddress: fromEmail,
      fromName,
    });

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
        log: [
          "[email:failed]",
          `from=${fromEmail}`,
          `to=${member.email}`,
          `error=${result.error}`,
        ].join(" "),
      };
    }

    return {
      ok: true,
      log: [
        `[email:${result.provider}]`,
        `displayFrom=${fromName}`,
        `to=${member.email}`,
        `subject=${subject}`,
        `landing=${simLink}`,
        result.id ? `id=${result.id}` : null,
      ]
        .filter(Boolean)
        .join(" "),
    };
  }

  if (template.channel === "sms") {
    const twilio = getTwilioConfig();
    const body = realisticSmsBody(simLink, member.name);

    if (!twilio.configured) {
      return {
        ok: false,
        error: twilio.hint,
        log: `[sms:failed] to=${member.phone} error=${twilio.hint}`,
      };
    }

    const result = await sendTrainingSms({
      to: member.phone,
      body,
    });

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
        log: `[sms:failed] to=${member.phone} error=${result.error}`,
      };
    }

    return {
      ok: true,
      log: [
        "[sms:twilio]",
        `from=${result.from}`,
        `to=${member.phone}`,
        `sid=${result.sid}`,
        `landing=${simLink}`,
      ].join(" "),
    };
  }

  // Voice call
  const twilio = getTwilioConfig();
  const spoken = realisticCallScript(member.name);

  if (twilio.configured) {
    const result = await placeTrainingCall({
      to: member.phone,
      speech: scriptToSpeech(spoken, revealLink),
      trackToken: delivery.trackToken,
      appOrigin,
    });

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
        log: `[call:failed] to=${member.phone} error=${result.error}`,
      };
    }

    return {
      ok: true,
      log: [
        "[call:twilio]",
        `from=${result.from}`,
        `to=${member.phone}`,
        `sid=${result.sid}`,
        `demoFallback=${callUrl}`,
        "voice=Polly.Matthew-Neural",
      ].join(" "),
    };
  }

  return {
    ok: true,
    log: [
      "[call:in-app]",
      `member=${member.name}`,
      `demoUrl=${callUrl}`,
      "voice=browser-speechSynthesis",
      "note=High-fidelity in-app incoming call UI with synthetic voice.",
    ].join(" "),
  };
}

/** @deprecated use deliverSimulation */
export const simulateSend = deliverSimulation;
