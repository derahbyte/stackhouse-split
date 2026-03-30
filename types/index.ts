export const TOOL_CATEGORIES = [
  "AI",
  "School",
  "Business",
  "Communication",
  "Finance",
  "Other"
] as const;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export type Tool = {
  id: string;
  name: string;
  url: string;
  description: string;
  category: ToolCategory;
  icon: string;
  favorite: boolean;
  domains: string[];
  createdAt: string;
  updatedAt: string;
};

export type UsageEntry = {
  id: string;
  toolId: string | null;
  domain: string;
  date: string;
  seconds: number;
  source: "sample" | "extension" | "manual";
};

export type SessionUser = {
  id: string;
  email: string | null;
};

export type AppSyncState = "local" | "remote";

export type TrackingSettings = {
  trackingEnabled: boolean;
  idleTimeoutSeconds: number;
  exportFormat: "json" | "csv";
  hideAnalyticsOnSharedScreens: boolean;
};

export type DashboardStats = {
  totalTools: number;
  favorites: number;
  trackedTodayMinutes: number;
  activeCategories: number;
};
