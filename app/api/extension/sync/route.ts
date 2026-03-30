import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { extensionSyncSchema } from "@/lib/validation/schemas";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = extensionSyncSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Supabase is not configured yet. The route is ready for deployment once env vars are set."
      },
      { status: 503 }
    );
  }

  const tokenHash = hashToken(parsed.data.syncToken);
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("extension_sync_token_hash", tokenHash)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Invalid sync token" }, { status: 401 });
  }

  const { data: tools } = await supabase
    .from("tools")
    .select("id,domains")
    .eq("user_id", profile.id);

  const matchedTool = (tools ?? []).find((tool) =>
    (tool.domains ?? []).some(
      (domain: string) =>
        parsed.data.domain === domain || parsed.data.domain.endsWith(`.${domain}`)
    )
  );

  const { error } = await supabase.from("usage_events").upsert(
    {
      user_id: profile.id,
      tool_id: matchedTool?.id ?? null,
      tracked_date: parsed.data.date,
      domain: parsed.data.domain,
      seconds: parsed.data.seconds,
      source: "extension",
      page_title: parsed.data.pageTitle ?? null
    },
    {
      onConflict: "user_id,tracked_date,domain"
    }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
