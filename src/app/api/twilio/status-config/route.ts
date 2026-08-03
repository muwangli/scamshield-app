import { NextResponse } from "next/server";
import { getTwilioConfig } from "@/lib/twilio";

export async function GET() {
  return NextResponse.json(getTwilioConfig());
}
