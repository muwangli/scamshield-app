import { NextResponse } from "next/server";
import { hashPassword, setSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";
import type { User } from "@/lib/types";
import { v4 as uuid } from "uuid";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    token?: string;
    name?: string;
    email?: string;
    password?: string;
  };

  const token = body.token?.trim();
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password ?? "";

  if (!token || !name || !email || password.length < 6) {
    return NextResponse.json(
      { error: "Name, email, password (6+ chars), and training token are required." },
      { status: 400 },
    );
  }

  const existing = await readDb();
  const delivery = existing.deliveries.find((d) => d.trackToken === token);
  if (!delivery) {
    return NextResponse.json({ error: "Invalid training link." }, { status: 404 });
  }
  if (existing.users?.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json(
      { error: "An account with that email already exists. Log in instead." },
      { status: 409 },
    );
  }

  const { hash, salt } = hashPassword(password);
  const user: User = {
    id: `user_${uuid().slice(0, 8)}`,
    role: "trainee",
    name,
    email,
    passwordHash: hash,
    passwordSalt: salt,
    memberId: delivery.memberId,
    createdAt: new Date().toISOString(),
  };

  await updateDb((db) => {
    if (!db.users) db.users = [];
    if (db.users.some((u) => u.email.toLowerCase() === email)) return;
    db.users.push(user);
  });

  await setSession(user);
  return NextResponse.json({
    user: {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    },
  });
}
