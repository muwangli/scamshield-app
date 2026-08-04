export type TemplateChannel = "email" | "sms" | "call";
export type Difficulty = 1 | 2 | 3;
export type CampaignStatus = "draft" | "queued" | "sent" | "completed";
export type DeliveryStatus = "queued" | "sent" | "failed" | "clicked" | "replied" | "passed";
export type RiskLevel = "Moderate Risk" | "High Risk";
export type UserRole = "owner" | "trainee";

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  memberId: string | null;
  createdAt: string;
}

export interface RedFlag {
  category: string;
  title: string;
  body: string;
  risk: RiskLevel;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  consentVerified: boolean;
  consentedAt: string | null;
  createdAt: string;
}

export interface Template {
  id: string;
  title: string;
  description: string;
  channel: TemplateChannel;
  difficulty: Difficulty;
  subject?: string;
  body: string;
  redFlags: RedFlag[];
  scriptNotes?: string;
  editable: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  templateId: string;
  memberIds: string[];
  status: CampaignStatus;
  createdAt: string;
  launchedAt: string | null;
}

export interface Delivery {
  id: string;
  campaignId: string;
  memberId: string;
  templateId: string;
  channel: TemplateChannel;
  status: DeliveryStatus;
  trackToken: string;
  fromAddress: string;
  sentAt: string | null;
  clickedAt: string | null;
  repliedAt: string | null;
  sandboxLog: string;
}

export interface ActivityItem {
  id: string;
  memberId: string;
  memberName: string;
  employeeId: string;
  simulation: string;
  at: string;
}

export interface Database {
  users: User[];
  members: Member[];
  templates: Template[];
  campaigns: Campaign[];
  deliveries: Delivery[];
  activity: ActivityItem[];
  meta: {
    lastTestLaunchedAt: string | null;
  };
}
