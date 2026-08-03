import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = await readDb();
  const consented = db.members.filter((m) => m.consentVerified).length;
  const totalMembers = db.members.length;
  const activeCampaigns = db.campaigns.filter(
    (c) => c.status === "sent" || c.status === "queued",
  ).length;

  const engaged = db.deliveries.filter(
    (d) => d.status === "clicked" || d.status === "replied",
  );
  const completed = db.deliveries.filter((d) =>
    ["clicked", "replied", "passed"].includes(d.status),
  );
  const vulnerabilityRate =
    completed.length === 0
      ? 0
      : Math.round((engaged.length / completed.length) * 1000) / 10;

  const byTemplate: Record<
    string,
    { title: string; channel: string; fails: number; total: number }
  > = {};

  for (const d of db.deliveries) {
    const template = db.templates.find((t) => t.id === d.templateId);
    if (!template) continue;
    if (!byTemplate[d.templateId]) {
      byTemplate[d.templateId] = {
        title: template.title,
        channel: template.channel,
        fails: 0,
        total: 0,
      };
    }
    byTemplate[d.templateId].total += 1;
    if (d.status === "clicked" || d.status === "replied") {
      byTemplate[d.templateId].fails += 1;
    }
  }

  const perMember = db.members.map((member) => {
    const deliveries = db.deliveries.filter((d) => d.memberId === member.id);
    const fails = deliveries.filter(
      (d) => d.status === "clicked" || d.status === "replied",
    );
    const passes = deliveries.filter((d) => d.status === "passed");
    const vulnTypes = fails.map((f) => {
      const t = db.templates.find((x) => x.id === f.templateId);
      return t?.title ?? "Unknown";
    });
    return {
      member,
      sent: deliveries.length,
      fails: fails.length,
      passes: passes.length,
      result: fails.length > 0 ? "fail" : passes.length > 0 ? "pass" : "pending",
      vulnerableTo: [...new Set(vulnTypes)],
    };
  });

  const trendBuckets = Array.from({ length: 6 }, (_, i) => {
    const end = new Date();
    end.setDate(end.getDate() - (5 - i) * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    const inBucket = db.deliveries.filter((d) => {
      const t = d.clickedAt || d.repliedAt || d.sentAt;
      if (!t) return false;
      const ts = new Date(t).getTime();
      return ts >= start.getTime() && ts < end.getTime();
    });
    const fails = inBucket.filter(
      (d) => d.status === "clicked" || d.status === "replied",
    ).length;
    return {
      label: `W${i + 1}`,
      sent: inBucket.length,
      fails,
      rate: inBucket.length ? Math.round((fails / inBucket.length) * 100) : 0,
    };
  });

  return NextResponse.json({
    overview: {
      totalMembers,
      consented,
      consentRate: totalMembers
        ? Math.round((consented / totalMembers) * 1000) / 10
        : 0,
      activeCampaigns,
      totalCampaigns: db.campaigns.length,
      vulnerabilityRate,
      totalDeliveries: db.deliveries.length,
      engaged: engaged.length,
      lastTestLaunchedAt: db.meta.lastTestLaunchedAt,
    },
    byTemplate: Object.values(byTemplate).sort((a, b) => b.fails - a.fails),
    perMember,
    trend: trendBuckets,
    activity: db.activity.slice(0, 10),
  });
}
