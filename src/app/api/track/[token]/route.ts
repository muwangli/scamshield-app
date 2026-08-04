import { NextResponse } from "next/server";
import { readDb, updateDb } from "@/lib/store";

type Params = { params: Promise<{ token: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { token } = await params;
  const db = await readDb();
  const delivery = db.deliveries.find((d) => d.trackToken === token);

  if (!delivery) {
    return NextResponse.json({ error: "Unknown tracking token." }, { status: 404 });
  }

  const template = db.templates.find((t) => t.id === delivery.templateId);
  const member = db.members.find((m) => m.id === delivery.memberId);

  return NextResponse.json({ delivery, template, member });
}

export async function POST(request: Request, { params }: Params) {
  const { token } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    action?: "click" | "reply" | "pass";
  };
  const action = body.action ?? "click";
  const now = new Date().toISOString();

  let payload = null as {
    delivery: (Awaited<ReturnType<typeof updateDb>>["deliveries"])[number];
    template: (Awaited<ReturnType<typeof updateDb>>["templates"])[number] | undefined;
    member: (Awaited<ReturnType<typeof updateDb>>["members"])[number] | undefined;
  } | null;

  await updateDb((db) => {
    const delivery = db.deliveries.find((d) => d.trackToken === token);
    if (!delivery) return;

    if (action === "pass") {
      // Completing the post-click lesson counts as a training pass.
      if (delivery.status !== "failed") {
        delivery.status = "passed";
      }
    } else if (action === "reply") {
      delivery.status = "replied";
      delivery.repliedAt = now;
      if (!delivery.clickedAt) delivery.clickedAt = now;
    } else {
      delivery.status = "clicked";
      delivery.clickedAt = now;
    }

    payload = {
      delivery,
      template: db.templates.find((t) => t.id === delivery.templateId),
      member: db.members.find((m) => m.id === delivery.memberId),
    };
  });

  if (!payload) {
    return NextResponse.json({ error: "Unknown tracking token." }, { status: 404 });
  }

  return NextResponse.json(payload);
}
