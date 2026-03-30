"use client";

import { demoTools, demoUsage, defaultTrackingSettings } from "@/data/demo";
import { Tool, TrackingSettings, UsageEntry } from "@/types";

const TOOLS_KEY = "toolflow.tools";
const USAGE_KEY = "toolflow.usage";
const SETTINGS_KEY = "toolflow.settings";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const raw = window.localStorage.getItem(key);

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  loadTools() {
    return readJson<Tool[]>(TOOLS_KEY, demoTools);
  },
  saveTools(tools: Tool[]) {
    writeJson(TOOLS_KEY, tools);
  },
  loadUsage() {
    return readJson<UsageEntry[]>(USAGE_KEY, demoUsage);
  },
  saveUsage(entries: UsageEntry[]) {
    writeJson(USAGE_KEY, entries);
  },
  loadSettings() {
    return readJson<TrackingSettings>(SETTINGS_KEY, defaultTrackingSettings);
  },
  saveSettings(settings: TrackingSettings) {
    writeJson(SETTINGS_KEY, settings);
  },
  seedDemoData() {
    if (typeof window === "undefined") {
      return;
    }

    if (!window.localStorage.getItem(TOOLS_KEY)) {
      writeJson(TOOLS_KEY, demoTools);
    }

    if (!window.localStorage.getItem(USAGE_KEY)) {
      writeJson(USAGE_KEY, demoUsage);
    }

    if (!window.localStorage.getItem(SETTINGS_KEY)) {
      writeJson(SETTINGS_KEY, defaultTrackingSettings);
    }
  }
};
