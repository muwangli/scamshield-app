import { NextResponse } from "next/server";
import { ensureOwnerSeed, getSessionUser } from "@/lib/auth";

export async function GET() {
  await ensureOwnerSeed();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      memberId: user.memberId,
    },
  });
}
