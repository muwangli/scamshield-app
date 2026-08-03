import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { deliverSimulation, sandboxFrom } from "@/lib/delivery";
import { getEmailConfig } from "@/lib/email";
import { readDb, updateDb } from "@/lib/store";
import { getTwilioConfig } from "@/lib/twilio";
import { employeeId } from "@/lib/utils";
import type { Campaign, Delivery } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    campaigns: db.campaigns,
    deliveries: db.deliveries,
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    templateId?: string;
    memberIds?: string[];
    name?: string;
  };

  const templateId = body.templateId;
  const memberIds = body.memberIds ?? [];

  if (!templateId || memberIds.length === 0) {
    return NextResponse.json(
      { error: "Select a template and at least one consented member." },
      { status: 400 },
    );
  }

  const db = await readDb();
  const template = db.templates.find((t) => t.id === templateId);
  if (!template) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  const selected = db.members.filter((m) => memberIds.includes(m.id));
  if (selected.length === 0) {
    return NextResponse.json({ error: "No matching members found." }, { status: 400 });
  }

  const blocked = selected.filter((m) => !m.consentVerified);
  if (blocked.length > 0) {
    return NextResponse.json(
      {
        error: `Cannot send tests to members without explicit consent: ${blocked
          .map((m) => m.name)
          .join(", ")}`,
      },
      { status: 403 },
    );
  }

  if (template.channel === "email") {
    const email = getEmailConfig();
    if (!email.configured) {
      return NextResponse.json(
        {
          error:
            "Email is not configured. Add RESEND_API_KEY, SENDGRID_API_KEY, or SMTP settings in .env.local (see .env.example).",
          hint: email.hint,
        },
        { status: 503 },
      );
    }
  }

  // SMS still needs Twilio. Calls fall back to the labeled in-app TRAINING demo.
  if (template.channel === "sms") {
    const twilio = getTwilioConfig();
    if (!twilio.configured) {
      return NextResponse.json(
        {
          error:
            "SMS is not configured. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env.local — or use a Call template for the in-app training demo.",
          hint: twilio.hint,
        },
        { status: 503 },
      );
    }
  }

  const origin = new URL(request.url).origin;
  const now = new Date().toISOString();
  const campaign: Campaign = {
    id: `cmp_${randomUUID().slice(0, 8)}`,
    name: body.name?.trim() || `${template.title} — ${new Date().toLocaleDateString()}`,
    templateId,
    memberIds: selected.map((m) => m.id),
    status: "sent",
    createdAt: now,
    launchedAt: now,
  };

  const deliveries: Delivery[] = [];
  const failures: string[] = [];

  for (const member of selected) {
    const delivery: Delivery = {
      id: `dlv_${randomUUID().slice(0, 8)}`,
      campaignId: campaign.id,
      memberId: member.id,
      templateId,
      channel: template.channel,
      status: "queued",
      trackToken: randomUUID().replace(/-/g, ""),
      fromAddress: sandboxFrom(template.channel),
      sentAt: null,
      clickedAt: null,
      repliedAt: null,
      sandboxLog: "",
    };

    const result = await deliverSimulation({
      member,
      template,
      delivery,
      appOrigin: origin,
    });

    delivery.sandboxLog = result.log;
    if (result.ok) {
      delivery.status = "sent";
      delivery.sentAt = now;
    } else {
      delivery.status = "failed";
      failures.push(`${member.email || member.name}: ${result.error}`);
    }
    deliveries.push(delivery);
  }

  const sentCount = deliveries.filter((d) => d.status === "sent").length;
  if (sentCount === 0) {
    return NextResponse.json(
      {
        error: "All deliveries failed.",
        details: failures,
        deliveries,
      },
      { status: 502 },
    );
  }

  campaign.status = failures.length ? "completed" : "sent";

  await updateDb((d) => {
    d.campaigns.unshift(campaign);
    d.deliveries.unshift(...deliveries);
    d.meta.lastTestLaunchedAt = now;
    for (const delivery of deliveries) {
      if (delivery.status !== "sent") continue;
      const member = d.members.find((m) => m.id === delivery.memberId);
      if (!member) continue;
      d.activity.unshift({
        id: `act_${randomUUID().slice(0, 8)}`,
        memberId: member.id,
        memberName: member.name,
        employeeId: employeeId(member.id),
        simulation: template.title,
        at: now,
      });
    }
    d.activity = d.activity.slice(0, 50);
  });

  const callLinks =
    template.channel === "call"
      ? deliveries
          .filter((d) => d.status === "sent")
          .map((d) => `${origin}/call/${d.trackToken}`)
      : [];

  const twilioReady = getTwilioConfig().configured;
  const emailNote =
    template.channel === "email"
      ? `Sent ${sentCount} email(s) to real inboxes.`
      : template.channel === "call"
        ? twilioReady
          ? `Placed ${sentCount} call(s) via Twilio.`
          : `Ready ${sentCount} in-app call demo(s). Open a link to start.`
        : template.channel === "sms"
          ? `Sent ${sentCount} text(s) via Twilio.`
          : `Delivered ${sentCount} message(s).`;

  return NextResponse.json(
    {
      campaign,
      deliveries,
      failures,
      callLinks,
      message: `${emailNote}${failures.length ? ` ${failures.length} failed.` : ""}`,
    },
    { status: 201 },
  );
}
