import "server-only";
import twilio from "twilio";

export type TwilioConfigStatus = {
  configured: boolean;
  from: string | null;
  hint: string;
};

/** Amazon Polly neural voice — clearly synthetic, not a real-person clone. */
const AI_VOICE = "Polly.Matthew-Neural";

export function getTwilioConfig(): TwilioConfigStatus {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = process.env.TWILIO_PHONE_NUMBER?.trim() || null;

  if (sid && token && from) {
    return {
      configured: true,
      from,
      hint: "Twilio is ready. Call/SMS campaigns will dial and text real numbers.",
    };
  }

  return {
    configured: false,
    from,
    hint: "Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env.local.",
  };
}

export function normalizePhone(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("+")) {
    const digits = "+" + trimmed.slice(1).replace(/\D/g, "");
    return digits.length >= 11 ? digits : null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits.length >= 10 ? `+${digits}` : null;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Turn a template script into spoken lines for TTS. */
export function scriptToSpeech(script: string, revealUrl: string): string {
  let text = script
    .replace(/^SYNTHETIC VOICE SCRIPT[^\n]*\n*/i, "")
    .replaceAll("{{TRACKING_LINK}}", "your ScamShield training summary link")
    .replaceAll("{TRACKING_LINK}", "your ScamShield training summary link")
    .replace(/https?:\/\/\S+/g, "your ScamShield training summary link")
    .replace(/["“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text.toLowerCase().includes("training")) {
    text = `This is an automated ScamShield training call, not a real support agent. ${text}`;
  }

  text += ` For your safety lesson, open this link on your phone later: ${revealUrl.replace(/^https?:\/\//, "")}`;
  return text.slice(0, 3500);
}

export function buildVoiceTwiml(params: {
  speech: string;
  gatherCallbackUrl?: string | null;
}): string {
  const say = `<Say voice="${AI_VOICE}">${escapeXml(params.speech)}</Say>`;

  if (params.gatherCallbackUrl) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather numDigits="1" timeout="8" action="${escapeXml(params.gatherCallbackUrl)}" method="POST">
    ${say}
    <Pause length="1"/>
    <Say voice="${AI_VOICE}">Press 1 if you would hang up and verify independently. Press 2 if you would continue talking to the caller.</Say>
  </Gather>
  <Say voice="${AI_VOICE}">No response received. Remember: hang up and verify unexpected support calls. Goodbye.</Say>
</Response>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${say}
  <Pause length="1"/>
  <Say voice="${AI_VOICE}">Pressing nothing is fine. Remember: hang up and verify unexpected support calls through official channels. Goodbye.</Say>
</Response>`;
}

function client() {
  const config = getTwilioConfig();
  if (!config.configured) {
    throw new Error(config.hint);
  }
  return {
    twilio: twilio(
      process.env.TWILIO_ACCOUNT_SID!.trim(),
      process.env.TWILIO_AUTH_TOKEN!.trim(),
    ),
    from: config.from!,
  };
}

export function webhookBase(appOrigin: string): string {
  return (
    process.env.TWILIO_WEBHOOK_BASE?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    appOrigin
  );
}

export async function placeTrainingCall(params: {
  to: string;
  speech: string;
  trackToken: string;
  appOrigin: string;
}): Promise<{ ok: true; sid: string; from: string } | { ok: false; error: string }> {
  const to = normalizePhone(params.to);
  if (!to) {
    return {
      ok: false,
      error: "Phone must be a real number in E.164 form, e.g. +15551234567.",
    };
  }

  try {
    const { twilio: api, from } = client();
    const base = webhookBase(params.appOrigin);
    const canGather =
      !base.includes("localhost") && !base.includes("127.0.0.1");
    const gatherCallbackUrl = canGather
      ? `${base}/api/twilio/gather?token=${encodeURIComponent(params.trackToken)}`
      : null;
    const statusCallback = canGather
      ? `${base}/api/twilio/status?token=${encodeURIComponent(params.trackToken)}`
      : undefined;

    const call = await api.calls.create({
      to,
      from,
      twiml: buildVoiceTwiml({ speech: params.speech, gatherCallbackUrl }),
      ...(statusCallback
        ? {
            statusCallback,
            statusCallbackMethod: "POST" as const,
            statusCallbackEvent: ["completed"],
          }
        : {}),
    });

    return { ok: true, sid: call.sid, from };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Twilio call failed";
    return { ok: false, error: message };
  }
}

export async function sendTrainingSms(params: {
  to: string;
  body: string;
}): Promise<{ ok: true; sid: string; from: string } | { ok: false; error: string }> {
  const to = normalizePhone(params.to);
  if (!to) {
    return {
      ok: false,
      error: "Phone must be a real number in E.164 form, e.g. +15551234567.",
    };
  }

  try {
    const { twilio: api, from } = client();
    const msg = await api.messages.create({
      to,
      from,
      body: params.body.slice(0, 1500),
    });
    return { ok: true, sid: msg.sid, from };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Twilio SMS failed";
    return { ok: false, error: message };
  }
}
