import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { readDb, updateDb } from "./store";
import type { User, UserRole } from "./types";

const COOKIE = "ss_session";
const SECRET = process.env.AUTH_SECRET || "scamshield-local-dev-secret";

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const useSalt = salt ?? randomBytes(16).toString("hex");
  const hash = scryptSync(password, useSalt, 32).toString("hex");
  return { hash, salt: useSalt };
}

export function verifyPassword(password: string, salt: string, hash: string): boolean {
  const next = scryptSync(password, salt, 32).toString("hex");
  try {
    return timingSafeEqual(Buffer.from(next, "hex"), Buffer.from(hash, "hex"));
  } catch {
    return false;
  }
}

function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("hex");
}

export function createSessionToken(userId: string, role: UserRole): string {
  const payload = `${userId}.${role}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

export function parseSessionToken(
  token: string | undefined,
): { userId: string; role: UserRole } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [userId, role, ts, sig] = parts;
  const payload = `${userId}.${role}.${ts}`;
  const expected = sign(payload);
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  if (role !== "owner" && role !== "trainee") return null;
  return { userId, role };
}

export async function setSession(user: User): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, createSessionToken(user.id, user.role), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const parsed = parseSessionToken(jar.get(COOKIE)?.value);
  if (!parsed) return null;
  const db = await readDb();
  const user = db.users?.find((u) => u.id === parsed.userId) ?? null;
  if (!user || user.role !== parsed.role) return null;
  return user;
}

export async function requireOwner(): Promise<User | null> {
  const user = await getSessionUser();
  if (!user || user.role !== "owner") return null;
  return user;
}

export async function ensureOwnerSeed(): Promise<void> {
  await updateDb((db) => {
    if (!db.users) db.users = [];
    if (db.users.some((u) => u.role === "owner")) return;
    const { hash, salt } = hashPassword("scamshield");
    db.users.push({
      id: "user_owner",
      role: "owner",
      name: "Workspace Owner",
      email: "owner@scamshield.app",
      passwordHash: hash,
      passwordSalt: salt,
      memberId: null,
      createdAt: new Date().toISOString(),
    });
  });
}
