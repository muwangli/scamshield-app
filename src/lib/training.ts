import { landingKindFor, type LandingKind } from "./sim-content";
import type { Template } from "./types";

export type TrainChoice = {
  id: string;
  label: string;
  correct: boolean;
  explain: string;
};

export type TrainQuestion = {
  id: string;
  prompt: string;
  choices: TrainChoice[];
};

export type TrainModule = {
  kind: LandingKind;
  headline: string;
  lesson: string;
  tip: string;
  questions: TrainQuestion[];
};

const MODULES: Record<LandingKind, Omit<TrainModule, "kind">> = {
  bank: {
    headline: "Bank alert phishing",
    lesson:
      "Real banks rarely ask you to sign in from a random email link. They send you into the app or the website you already bookmarked.",
    tip: "If a bank email feels urgent, open the bank app yourself—never use the link in the message.",
    questions: [
      {
        id: "bank-q1",
        prompt: "A bank email says “Verify this sign-in now or your account will be locked.” What’s the safest move?",
        choices: [
          {
            id: "a",
            label: "Click the link and sign in so nothing gets locked",
            correct: false,
            explain: "Urgency is the bait. Attackers want you to rush and type credentials on a fake page.",
          },
          {
            id: "b",
            label: "Ignore the link and open the bank app or typed website yourself",
            correct: true,
            explain: "Going through the official app/site avoids fake login pages hidden in email links.",
          },
          {
            id: "c",
            label: "Reply with the last 4 digits of your card to confirm identity",
            correct: false,
            explain: "Never send account details by email reply. Banks won’t ask for that this way.",
          },
        ],
      },
      {
        id: "bank-q2",
        prompt: "Which clue often means a bank email is fake?",
        choices: [
          {
            id: "a",
            label: "It uses your first name",
            correct: false,
            explain: "Scammers can personalize messages. Names alone don’t prove a message is real.",
          },
          {
            id: "b",
            label: "The link goes to a lookalike site, not the bank you typed yourself",
            correct: true,
            explain: "Always check the real destination. Lookalike domains are a classic phishing trick.",
          },
          {
            id: "c",
            label: "It mentions unusual activity",
            correct: false,
            explain: "Real banks may mention unusual activity—but they still won’t need a cold email login link.",
          },
        ],
      },
    ],
  },
  package: {
    headline: "Delivery scam links",
    lesson:
      "Package scams create panic about a missed delivery, then push a “confirm address / pay fee” page that steals info.",
    tip: "Track packages only on the retailer’s or carrier’s official site/app—not from an unexpected email link.",
    questions: [
      {
        id: "pkg-q1",
        prompt: "You get an email saying a package can’t be delivered unless you confirm now. Best action?",
        choices: [
          {
            id: "a",
            label: "Click Confirm and enter your address to keep the package moving",
            correct: false,
            explain: "That’s the trap. The page may harvest personal data or payment details.",
          },
          {
            id: "b",
            label: "Check the store/carrier app with the order number you already have",
            correct: true,
            explain: "Official tracking avoids fake “redelivery” pages that only exist in the email.",
          },
          {
            id: "c",
            label: "Forward the email to friends so they can watch for their packages too",
            correct: false,
            explain: "Forwarding spreads the scam. Verify first, then delete or report the message.",
          },
        ],
      },
      {
        id: "pkg-q2",
        prompt: "What should make you suspicious in a delivery email?",
        choices: [
          {
            id: "a",
            label: "A tiny redelivery fee and a short deadline",
            correct: true,
            explain: "Small fees + countdown timers are common pressure tricks in parcel phishing.",
          },
          {
            id: "b",
            label: "A tracking number format that looks normal",
            correct: false,
            explain: "Scammers can invent realistic-looking tracking numbers.",
          },
          {
            id: "c",
            label: "The carrier logo in the email",
            correct: false,
            explain: "Logos are easy to copy. Don’t trust branding alone.",
          },
        ],
      },
    ],
  },
  it: {
    headline: "IT / account lock phishing",
    lesson:
      "Fake IT alerts copy workplace language—“verify it’s you,” “password resets,” “SSO continue”—to steal logins.",
    tip: "Use your company’s real portal bookmark or IT help channel. Don’t unlock accounts from cold email links.",
    questions: [
      {
        id: "it-q1",
        prompt: "An email says your work sign-in was paused and asks you to Continue with email. What should you do?",
        choices: [
          {
            id: "a",
            label: "Click through and re-enter your password so you can get back to work",
            correct: false,
            explain: "That’s exactly how credential phishing works—fake urgency about losing access.",
          },
          {
            id: "b",
            label: "Go to the company login page you already trust, or contact IT through a known channel",
            correct: true,
            explain: "Known portals and verified IT channels keep you off attacker-controlled pages.",
          },
          {
            id: "c",
            label: "Send your password to the IT address in the email so they can unlock you",
            correct: false,
            explain: "Real IT will never ask you to email your password.",
          },
        ],
      },
      {
        id: "it-q2",
        prompt: "Which habit best protects work accounts?",
        choices: [
          {
            id: "a",
            label: "Reuse one strong password everywhere so you remember it",
            correct: false,
            explain: "Reuse means one phish can open many accounts. Use a password manager instead.",
          },
          {
            id: "b",
            label: "Turn on MFA and never sign in from unexpected email links",
            correct: true,
            explain: "MFA plus avoiding email login links blocks most opportunistic account takeovers.",
          },
          {
            id: "c",
            label: "Disable browser autofill so phishing sites can’t see anything",
            correct: false,
            explain: "Autofill isn’t the main risk—typing secrets into a fake page is.",
          },
        ],
      },
    ],
  },
  sms: {
    headline: "Urgent text / shared-file traps",
    lesson:
      "SMS and “shared document” links feel personal and time-sensitive. The goal is still the same: get you onto a fake page fast.",
    tip: "If a text asks you to open a file or fix a payment, verify with the person through a channel you already use.",
    questions: [
      {
        id: "sms-q1",
        prompt: "A text says a contact shared a document and includes a link. Safest response?",
        choices: [
          {
            id: "a",
            label: "Open it immediately—shared docs are usually time-sensitive",
            correct: false,
            explain: "Speed is the scam’s friend. Confirm the share with the person first.",
          },
          {
            id: "b",
            label: "Message or call the person on a known number/app and ask if they sent it",
            correct: true,
            explain: "Out-of-band confirmation catches spoofed “shared file” messages.",
          },
          {
            id: "c",
            label: "Click, then scan the page with antivirus after you sign in",
            correct: false,
            explain: "Once credentials are entered, the damage may already be done.",
          },
        ],
      },
      {
        id: "sms-q2",
        prompt: "Why are short links in texts risky?",
        choices: [
          {
            id: "a",
            label: "They hide the real website until after you tap",
            correct: true,
            explain: "Shorteners and preview text can mask lookalike domains.",
          },
          {
            id: "b",
            label: "They always come from your phone company",
            correct: false,
            explain: "Anyone can send shortened links in SMS.",
          },
          {
            id: "c",
            label: "They only work on Wi‑Fi",
            correct: false,
            explain: "Network type doesn’t make a phishing link safe.",
          },
        ],
      },
    ],
  },
  generic: {
    headline: "Phishing fundamentals",
    lesson:
      "Most phishing messages mix a believable story, a sense of urgency, and a link that looks almost right.",
    tip: "Pause. Hover/long-press links. Navigate yourself to official sites instead of trusting the message.",
    questions: [
      {
        id: "gen-q1",
        prompt: "What’s the #1 reason people fall for phishing?",
        choices: [
          {
            id: "a",
            label: "They rush when a message feels urgent or scary",
            correct: true,
            explain: "Attackers design stress. Slowing down breaks the script.",
          },
          {
            id: "b",
            label: "Their antivirus was turned off",
            correct: false,
            explain: "Antivirus helps, but judgment about links and logins matters more for phishing.",
          },
          {
            id: "c",
            label: "Email apps automatically trust every logo",
            correct: false,
            explain: "Logos are decoration. They’re not a security check.",
          },
        ],
      },
      {
        id: "gen-q2",
        prompt: "Before clicking a link in an unexpected email, you should…",
        choices: [
          {
            id: "a",
            label: "Check the sender display name only",
            correct: false,
            explain: "Display names are trivial to fake. Check the full address and destination.",
          },
          {
            id: "b",
            label: "Open a new tab and go to the official site/app yourself",
            correct: true,
            explain: "Self-navigation is the reliable habit that skips malicious redirects.",
          },
          {
            id: "c",
            label: "Forward it to your whole team for opinions",
            correct: false,
            explain: "That can spread the phish. Report through your normal security channel instead.",
          },
        ],
      },
    ],
  },
};

export function trainModuleFor(template: Template): TrainModule {
  const kind = landingKindFor(template);
  return { kind, ...MODULES[kind] };
}
