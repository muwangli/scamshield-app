# ScamShield

Consent-based phishing and scam-awareness training for teams. Admins enroll opted-in members, launch sandboxed email/SMS/call simulations, and anyone who engages is taken to an instant education page.

## MVP features

- **Command Center** — health overview, quick launch, recent activity
- **Member management** — name/email/phone with explicit consent toggle (required to send)
- **Template library** — 3 email templates, 1 SMS template, 1 synthetic call script (editable)
- **Sandbox delivery** — logged locally from `@scamshield-test.com` / sandbox numbers (SendGrid & Twilio adapters ready)
- **Click tracking** — tokens record engagement; no sensitive bait data is collected
- **Instant reveal** — “This was a Safety Test” + red-flag micro-lesson
- **Results dashboard** — pass/fail by member, vulnerability by scam type, weekly trend

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Local JSON store (`data/db.json`)
- Simulated email / SMS / voice delivery (no real spoofing)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> If Node isn’t on your PATH, this repo can use a portable Node under `.tools/node` (see scripts below).

```powershell
$env:Path = "C:\Users\admin\scamshield\.tools\node;" + $env:Path
npm install
npm run dev
```

## Consent & safety guardrails

- Members cannot be added without confirming explicit opt-in
- Campaigns reject any recipient with consent off
- Sends never spoof real banks, people, or companies
- Links only open the in-app `/reveal/[token]` education page
- Failure = click or reply — never collecting SSNs, bank info, or passwords

## Wiring real providers later

Replace the adapters in `src/lib/delivery.ts` with SendGrid / Twilio SDK calls. Keep the same sandbox from-addresses/numbers and never enable real-brand spoofing.
