import { sanitizeDomain } from "@/lib/utils";
import { z } from "zod";
import { TOOL_CATEGORIES } from "@/types";

const urlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .refine((value) => value.startsWith("https://"), "Only HTTPS URLs are allowed");

export const toolSchema = z.object({
  name: z.string().trim().min(2).max(60),
  url: urlSchema,
  description: z.string().trim().min(4).max(180),
  category: z.enum(TOOL_CATEGORIES),
  icon: z.string().trim().min(2).max(32),
  favorite: z.boolean().default(false),
  domains: z
    .array(
      z
        .string()
        .trim()
        .min(2)
        .transform((value) => sanitizeDomain(value))
        .refine((value) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(value), "Enter valid tracking domains")
    )
    .min(1)
});

export const settingsSchema = z.object({
  trackingEnabled: z.boolean(),
  idleTimeoutSeconds: z.coerce.number().min(30).max(900),
  exportFormat: z.enum(["json", "csv"]),
  hideAnalyticsOnSharedScreens: z.boolean()
});

export const extensionSyncSchema = z.object({
  syncToken: z.string().trim().min(20),
  domain: z
    .string()
    .trim()
    .min(2)
    .transform((value) => sanitizeDomain(value)),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seconds: z.number().int().min(1).max(86400),
  pageTitle: z.string().trim().max(120).optional()
});
