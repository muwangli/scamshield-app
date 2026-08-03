import { NextResponse } from "next/server";
import { updateDb } from "@/lib/store";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const form = await request.formData();
  const callStatus = String(form.get("CallStatus") ?? "");
  const callSid = String(form.get("CallSid") ?? "");

  if (token) {
    await updateDb((db) => {
      const delivery = db.deliveries.find((d) => d.trackToken === token);
      if (!delivery) return;
      delivery.sandboxLog = `${delivery.sandboxLog} | status=${callStatus} sid=${callSid}`;
    });
  }

  return NextResponse.json({ ok: true });
}
