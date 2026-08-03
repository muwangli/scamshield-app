import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { readDb, updateDb } from "@/lib/store";
import type { Member } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ members: db.members });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    consentVerified?: boolean;
  };

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const phone = body.phone?.trim();
  const consentVerified = Boolean(body.consentVerified);

  if (!name || !email || !phone) {
    return NextResponse.json(
      { error: "Name, email, and phone are required." },
      { status: 400 },
    );
  }

  if (!consentVerified) {
    return NextResponse.json(
      {
        error:
          "Explicit consent is required before a member can be enrolled for simulations.",
      },
      { status: 400 },
    );
  }

  const db = await readDb();
  if (db.members.some((m) => m.email === email)) {
    return NextResponse.json(
      { error: "A member with this email already exists." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const member: Member = {
    id: `mem_${randomUUID().slice(0, 8)}`,
    name,
    email,
    phone,
    consentVerified: true,
    consentedAt: now,
    createdAt: now,
  };

  await updateDb((d) => {
    d.members.unshift(member);
  });

  return NextResponse.json({ member }, { status: 201 });
}
