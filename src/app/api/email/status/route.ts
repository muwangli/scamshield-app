import { NextResponse } from "next/server";
import { getEmailConfig } from "@/lib/email";

export async function GET() {
  return NextResponse.json(getEmailConfig());
}
