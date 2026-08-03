import { NextResponse } from "next/server";
import { updateDb } from "@/lib/store";

/** Twilio posts here when the recipient presses a key during the training call. */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const form = await request.formData();
  const digits = String(form.get("Digits") ?? "").trim();
  const now = new Date().toISOString();

  if (token) {
    await updateDb((db) => {
      const delivery = db.deliveries.find((d) => d.trackToken === token);
      if (!delivery) return;

      // 1 = would hang up / verify (pass). 2 = would continue (fail/engage).
      if (digits === "1") {
        if (delivery.status === "sent" || delivery.status === "queued") {
          delivery.status = "passed";
        }
        delivery.sandboxLog = `${delivery.sandboxLog} | gather=1(pass)`;
      } else if (digits === "2") {
        delivery.status = "replied";
        delivery.repliedAt = now;
        if (!delivery.clickedAt) delivery.clickedAt = now;
        delivery.sandboxLog = `${delivery.sandboxLog} | gather=2(engaged)`;
      } else {
        delivery.sandboxLog = `${delivery.sandboxLog} | gather=${digits || "none"}`;
      }
    });
  }

  const say =
    digits === "1"
      ? "Good choice. Always hang up and verify unexpected support calls. This training call is complete."
      : digits === "2"
        ? "That response would be risky in a real scam. Review your ScamShield safety lesson for the red flags. Goodbye."
        : "Thanks for participating in this ScamShield training call. Goodbye.";

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Matthew-Neural">${say}</Say>
  <Hangup/>
</Response>`;

  return new NextResponse(twiml, {
    status: 200,
    headers: { "Content-Type": "text/xml" },
  });
}
