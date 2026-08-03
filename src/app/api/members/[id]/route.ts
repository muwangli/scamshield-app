import { NextResponse } from "next/server";
import { updateDb } from "@/lib/store";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as {
    consentVerified?: boolean;
    name?: string;
    email?: string;
    phone?: string;
  };

  let updated = null as Awaited<ReturnType<typeof updateDb>>["members"][number] | null;
  let error: string | null = null;

  await updateDb((db) => {
    const member = db.members.find((m) => m.id === id);
    if (!member) {
      error = "Member not found.";
      return;
    }

    if (typeof body.name === "string" && body.name.trim()) {
      member.name = body.name.trim();
    }
    if (typeof body.email === "string" && body.email.trim()) {
      member.email = body.email.trim().toLowerCase();
    }
    if (typeof body.phone === "string" && body.phone.trim()) {
      member.phone = body.phone.trim();
    }
    if (typeof body.consentVerified === "boolean") {
      member.consentVerified = body.consentVerified;
      member.consentedAt = body.consentVerified
        ? new Date().toISOString()
        : null;
    }

    updated = member;
  });

  if (error || !updated) {
    return NextResponse.json({ error: error ?? "Member not found." }, { status: 404 });
  }

  return NextResponse.json({ member: updated });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  let found = false;

  await updateDb((db) => {
    const before = db.members.length;
    db.members = db.members.filter((m) => m.id !== id);
    found = db.members.length < before;
    if (found) {
      // Drop this person from future campaign targeting lists.
      db.campaigns = db.campaigns.map((c) => ({
        ...c,
        memberIds: c.memberIds.filter((mid) => mid !== id),
      }));
    }
  });

  if (!found) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
