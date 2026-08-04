import type { Database } from "./types";

export const SEED_DB: Database = {
  meta: {
    lastTestLaunchedAt: null,
  },
  // Owner password is set on first boot via ensureOwnerSeed() → owner@scamshield.app / scamshield
  users: [],
  members: [
    {
      id: "mem_jane",
      name: "Jane Doe",
      email: "jane.doe@enterprise.com",
      phone: "+15550101",
      consentVerified: true,
      consentedAt: "2026-07-20T14:00:00.000Z",
      createdAt: "2026-07-20T14:00:00.000Z",
    },
    {
      id: "mem_james",
      name: "James Sullivan",
      email: "james.sullivan@enterprise.com",
      phone: "+15550102",
      consentVerified: true,
      consentedAt: "2026-07-18T10:00:00.000Z",
      createdAt: "2026-07-18T10:00:00.000Z",
    },
    {
      id: "mem_linda",
      name: "Linda Martinez",
      email: "linda.martinez@enterprise.com",
      phone: "+15550103",
      consentVerified: false,
      consentedAt: null,
      createdAt: "2026-07-22T09:00:00.000Z",
    },
    {
      id: "mem_brian",
      name: "Brian Kim",
      email: "brian.kim@enterprise.com",
      phone: "+15550104",
      consentVerified: true,
      consentedAt: "2026-07-19T16:30:00.000Z",
      createdAt: "2026-07-19T16:30:00.000Z",
    },
  ],
  templates: [
    {
      id: "tpl_bank_alert",
      title: "Bank Security Alert",
      description:
        "Looks like a real bank security email — unrecognized device, urgent lock warning, big 'Secure my account' button.",
      channel: "email",
      difficulty: 2,
      subject: "New sign-in on your account",
      body: `Hi,

We noticed a recent sign-in on your account from a device we don't recognize.

If this was you, you can ignore this message. Otherwise, review the details here:
{{TRACKING_LINK}}

Account support`,
      redFlags: [
        {
          category: "SENDER IDENTITY",
          title: "Lookalike / unexpected sender",
          body: "Hover the From address. Real banks use their official domain — not a lookalike notify domain.",
          risk: "Moderate Risk",
        },
        {
          category: "THE HOOK",
          title: "Fear of account takeover",
          body: "Unrecognized device + countdown pressure makes people click before thinking.",
          risk: "High Risk",
        },
        {
          category: "DESTINATION",
          title: "Login page in an email link",
          body: "Open your bank app or type the official URL yourself. Never sign in from an email button.",
          risk: "High Risk",
        },
      ],
      editable: true,
    },
    {
      id: "tpl_package",
      title: "Package Delivery Pending",
      description:
        "Missed-delivery email with a tiny 'redelivery fee' — classic parcel scam layout and urgency.",
      channel: "email",
      difficulty: 1,
      subject: "Delivery update for your package",
      body: `Hi,

Your carrier couldn't complete delivery today and needs a quick address confirmation.

View the update here:
{{TRACKING_LINK}}

Shipping support`,
      redFlags: [
        {
          category: "THE HOOK",
          title: "Tiny unexpected fee",
          body: "Scammers ask for $1–$3 so it feels low-risk. Real carriers rarely collect fees through random email links.",
          risk: "High Risk",
        },
        {
          category: "SENDER IDENTITY",
          title: "Generic shipment notice",
          body: "No order you recognize? Check the retailer's official tracking page instead.",
          risk: "Moderate Risk",
        },
        {
          category: "DESTINATION",
          title: "Payment page from email",
          body: "Never enter card details from an unsolicited delivery email.",
          risk: "High Risk",
        },
      ],
      editable: true,
    },
    {
      id: "tpl_account_locked",
      title: "Account Locked Verification",
      description:
        "Corporate IT panic email — account locked, 30-minute deadline, verify-now button.",
      channel: "email",
      difficulty: 3,
      subject: "Please review a recent sign-in attempt",
      body: `Hi,

We paused sign-in on your workspace account after a few unsuccessful attempts.

You can review the activity here:
{{TRACKING_LINK}}

IT support`,
      redFlags: [
        {
          category: "THE HOOK",
          title: "Artificial deadline",
          body: '"Within 30 minutes" is designed to stop you from calling the real helpdesk.',
          risk: "High Risk",
        },
        {
          category: "SENDER IDENTITY",
          title: "Impersonated IT",
          body: "Confirm with IT through a known channel — chat in your company portal or a saved number.",
          risk: "High Risk",
        },
        {
          category: "DESTINATION",
          title: "Fake SSO / verify page",
          body: "Unexpected verification pages are classic credential traps.",
          risk: "High Risk",
        },
      ],
      editable: true,
    },
    {
      id: "tpl_urgent_sms",
      title: "Urgent Contact Request",
      description:
        "CEO-style smishing text: urgency, authority, confidential payment request + link.",
      channel: "sms",
      difficulty: 2,
      body: `Hi — it's Alex (CEO office). Need you to handle a confidential vendor payment before EOD. Can you take care of this now? {{TRACKING_LINK}}`,
      redFlags: [
        {
          category: "THE HOOK",
          title: "Authority + urgency",
          body: "Boss/CEO texts demanding fast action are a top social-engineering pattern.",
          risk: "High Risk",
        },
        {
          category: "SENDER IDENTITY",
          title: "Unknown number",
          body: "Call or Slack the person on a known channel before acting on money requests.",
          risk: "High Risk",
        },
        {
          category: "DESTINATION",
          title: "Link in a surprise text",
          body: "Treat unexpected links in SMS as hostile until verified out-of-band.",
          risk: "Moderate Risk",
        },
      ],
      editable: true,
    },
    {
      id: "tpl_tech_call",
      title: "Tech Support Voice Verification",
      description:
        "Incoming 'Device Security' call UI with synthetic voice claiming your PC is compromised.",
      channel: "call",
      difficulty: 3,
      body: `Hello. This is Alex calling from device security support. We have detected unusual remote access activity on your computer and your accounts may already be compromised. I need you to stay on the line. Do not hang up. I can walk you through installing a support tool so we can remove the threat right now.`,
      scriptNotes:
        "In-app call uses a phone-OS UI + ringtone + synthetic TTS. Decline = pass. Following instructions = fail → lesson.",
      redFlags: [
        {
          category: "THE HOOK",
          title: "Unsolicited tech panic",
          body: "Real vendors do not cold-call claiming your device is infected and demanding remote access.",
          risk: "High Risk",
        },
        {
          category: "SENDER IDENTITY",
          title: "Unverifiable caller",
          body: "Hang up and call the company using a number from their official site.",
          risk: "High Risk",
        },
        {
          category: "DESTINATION",
          title: "Remote access trap",
          body: "Never install remote tools or read back codes for unexpected support calls.",
          risk: "High Risk",
        },
      ],
      editable: true,
    },
  ],
  campaigns: [],
  deliveries: [],
  activity: [],
};
