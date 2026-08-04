import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 400 });
  }
  const db = await readDb();
  const delivery = db.deliveries.find((d) => d.trackToken === token);
  if (!delivery) {
    return NextResponse.json({ error: "Invalid training link." }, { status: 404 });
  }
  const member = db.members.find((m) => m.id === delivery.memberId);
  return NextResponse.json({
    name: member?.name ?? "",
    email: member?.email ?? "",
    simulation: db.templates.find((t) => t.id === delivery.templateId)?.title ?? "Training",
  });
}
