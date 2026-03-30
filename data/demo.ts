import { Tool, TrackingSettings, UsageEntry } from "@/types";

const now = new Date();

const dayOffset = (days: number) => {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};

export const demoTools: Tool[] = [
  {
    id: "tool-cursor",
    name: "Cursor",
    url: "https://www.cursor.com",
    description: "AI-assisted coding workspace for faster development.",
    category: "AI",
    icon: "Github",
    favorite: true,
    domains: ["cursor.com", "www.cursor.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-chatgpt",
    name: "ChatGPT",
    url: "https://chatgpt.com",
    description: "Idea generation, drafting, planning, and support.",
    category: "AI",
    icon: "Sparkles",
    favorite: true,
    domains: ["chatgpt.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-claude",
    name: "Claude",
    url: "https://claude.ai",
    description: "Long-form writing, research, and reasoning support.",
    category: "AI",
    icon: "Bot",
    favorite: true,
    domains: ["claude.ai"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-relume",
    name: "Relume",
    url: "https://www.relume.io",
    description: "Site maps, wireframes, and AI-assisted website planning.",
    category: "AI",
    icon: "Palette",
    favorite: false,
    domains: ["relume.io", "app.relume.io"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-canva",
    name: "Canva",
    url: "https://www.canva.com",
    description: "Designs, presentations, visuals, and brand assets.",
    category: "Business",
    icon: "Palette",
    favorite: true,
    domains: ["canva.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-framer",
    name: "Framer",
    url: "https://www.framer.com",
    description: "Responsive site design, publishing, and prototyping.",
    category: "Business",
    icon: "Palette",
    favorite: false,
    domains: ["framer.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-adobe-firefly",
    name: "Adobe Firefly",
    url: "https://firefly.adobe.com",
    description: "Creative image generation and branded visual asset creation.",
    category: "Business",
    icon: "Palette",
    favorite: false,
    domains: ["firefly.adobe.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-wordpress",
    name: "WordPress",
    url: "https://wordpress.com",
    description: "Publishing, content management, and site operations.",
    category: "Business",
    icon: "Globe",
    favorite: true,
    domains: ["wordpress.com", "wp-admin"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-elementor",
    name: "Elementor",
    url: "https://elementor.com",
    description: "Visual WordPress site building and page design workflows.",
    category: "Business",
    icon: "Globe",
    favorite: false,
    domains: ["elementor.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-wpcode",
    name: "WPCode",
    url: "https://wpcode.com",
    description: "Manage snippets, inserts, and WordPress custom code safely.",
    category: "Business",
    icon: "Globe",
    favorite: false,
    domains: ["wpcode.com", "app.wpcode.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-github",
    name: "GitHub",
    url: "https://github.com",
    description: "Code hosting, pull requests, and project collaboration.",
    category: "Business",
    icon: "Github",
    favorite: true,
    domains: ["github.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-gohighlevel",
    name: "GoHighLevel",
    url: "https://www.gohighlevel.com",
    description: "CRM, automation, funnels, and client communication.",
    category: "Business",
    icon: "FolderKanban",
    favorite: true,
    domains: ["gohighlevel.com", "app.gohighlevel.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-quickbooks",
    name: "QuickBooks",
    url: "https://quickbooks.intuit.com",
    description: "Accounting, invoicing, and business financial management.",
    category: "Finance",
    icon: "WalletCards",
    favorite: true,
    domains: ["quickbooks.intuit.com", "app.qbo.intuit.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-stripe",
    name: "Stripe",
    url: "https://dashboard.stripe.com",
    description: "Payments, subscriptions, and revenue operations.",
    category: "Finance",
    icon: "WalletCards",
    favorite: true,
    domains: ["dashboard.stripe.com", "stripe.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-make",
    name: "Make.com",
    url: "https://www.make.com",
    description: "Automation workflows and system integrations.",
    category: "Business",
    icon: "Sparkles",
    favorite: true,
    domains: ["make.com", "eu1.make.com", "us1.make.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-gmail",
    name: "Gmail",
    url: "https://mail.google.com",
    description: "Email, replies, and daily communication management.",
    category: "Communication",
    icon: "Mail",
    favorite: true,
    domains: ["mail.google.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-whatsapp",
    name: "WhatsApp",
    url: "https://web.whatsapp.com",
    description: "Fast messaging and real-time team or client chats.",
    category: "Communication",
    icon: "MessageCircle",
    favorite: false,
    domains: ["web.whatsapp.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-slack",
    name: "Slack",
    url: "https://slack.com",
    description: "Team communication, channels, and workspace coordination.",
    category: "Communication",
    icon: "MessageCircle",
    favorite: true,
    domains: ["slack.com", "app.slack.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-google-calendar",
    name: "Google Calendar",
    url: "https://calendar.google.com",
    description: "Scheduling, availability, and meeting planning.",
    category: "Communication",
    icon: "Mail",
    favorite: false,
    domains: ["calendar.google.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-jasper",
    name: "Jasper",
    url: "https://www.jasper.ai",
    description: "Marketing-focused AI writing and campaign support.",
    category: "Other",
    icon: "Bot",
    favorite: false,
    domains: ["jasper.ai", "app.jasper.ai"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-surfer-seo",
    name: "Surfer SEO",
    url: "https://surferseo.com",
    description: "SEO planning, optimization, and ranking workflows.",
    category: "Other",
    icon: "Globe",
    favorite: false,
    domains: ["surferseo.com", "app.surferseo.com"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "tool-notion",
    name: "Notion",
    url: "https://www.notion.so",
    description: "Workspace notes, docs, and content planning.",
    category: "Other",
    icon: "NotebookTabs",
    favorite: true,
    domains: ["notion.so"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  }
];

const demoUsageSeed: Array<[string, string, number, number]> = [
  ["tool-chatgpt", "chatgpt.com", 110, 0],
  ["tool-claude", "claude.ai", 50, 0],
  ["tool-make", "make.com", 90, 0],
  ["tool-wordpress", "wordpress.com", 32, 0],
  ["tool-canva", "canva.com", 72, 0],
  ["tool-cursor", "cursor.com", 68, 0],
  ["tool-gohighlevel", "app.gohighlevel.com", 45, 0],
  ["tool-slack", "app.slack.com", 28, 0],
  ["tool-chatgpt", "chatgpt.com", 85, 1],
  ["tool-gmail", "mail.google.com", 74, 1],
  ["tool-canva", "canva.com", 66, 1],
  ["tool-cursor", "cursor.com", 54, 1],
  ["tool-relume", "app.relume.io", 39, 1],
  ["tool-surfer-seo", "app.surferseo.com", 31, 1],
  ["tool-chatgpt", "chatgpt.com", 98, 2],
  ["tool-framer", "framer.com", 55, 2],
  ["tool-cursor", "cursor.com", 76, 2],
  ["tool-wpcode", "wpcode.com", 44, 2],
  ["tool-chatgpt", "chatgpt.com", 70, 3],
  ["tool-claude", "claude.ai", 48, 3],
  ["tool-jasper", "jasper.ai", 83, 3],
  ["tool-wordpress", "wordpress.com", 34, 3],
  ["tool-stripe", "dashboard.stripe.com", 47, 3],
  ["tool-chatgpt", "chatgpt.com", 66, 4],
  ["tool-canva", "canva.com", 88, 4],
  ["tool-adobe-firefly", "firefly.adobe.com", 41, 4],
  ["tool-elementor", "elementor.com", 29, 4],
  ["tool-chatgpt", "chatgpt.com", 94, 5],
  ["tool-make", "make.com", 58, 5],
  ["tool-cursor", "cursor.com", 63, 5],
  ["tool-gohighlevel", "app.gohighlevel.com", 51, 5],
  ["tool-chatgpt", "chatgpt.com", 103, 6],
  ["tool-canva", "canva.com", 60, 6],
  ["tool-notion", "notion.so", 71, 6],
  ["tool-quickbooks", "app.qbo.intuit.com", 42, 6]
];

export const demoUsage: UsageEntry[] = demoUsageSeed.map(([toolId, domain, minutes, daysAgo], index) => ({
  id: `usage-${index + 1}`,
  toolId,
  domain,
  date: dayOffset(daysAgo),
  seconds: minutes * 60,
  source: "sample" as const
}));

export const defaultTrackingSettings: TrackingSettings = {
  trackingEnabled: true,
  idleTimeoutSeconds: 120,
  exportFormat: "json",
  hideAnalyticsOnSharedScreens: false
};
