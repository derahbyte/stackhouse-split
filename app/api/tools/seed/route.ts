import { NextResponse } from "next/server";
import { demoTools, demoUsage, defaultTrackingSettings } from "@/data/demo";

export async function GET() {
  return NextResponse.json({
    tools: demoTools,
    usage: demoUsage,
    settings: defaultTrackingSettings
  });
}
