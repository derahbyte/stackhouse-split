import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("syncToken")?.trim();

  if (!token) {
    return NextResponse.json({ error: "Missing sync token." }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured yet." }, { status: 503 });
  }

  const tokenHash = hashToken(token);
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("extension_sync_token_hash", tokenHash)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Invalid sync token." }, { status: 401 });
  }

  const { data: tools, error } = await supabase
    .from("tools")
    .select("domains")
    .eq("user_id", profile.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const domains = Array.from(
    new Set(
      (tools ?? [])
        .flatMap((tool) => tool.domains ?? [])
        .map((domain) => String(domain).replace(/^www\./, "").toLowerCase())
    )
  );

  return NextResponse.json({ domains });
}
