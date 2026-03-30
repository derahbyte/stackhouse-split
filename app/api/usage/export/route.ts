import { NextResponse } from "next/server";
import { demoUsage } from "@/data/demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toCsvValue } from "@/lib/utils";

function toCsv(rows: typeof demoUsage) {
  const headers = ["id", "toolId", "domain", "date", "seconds", "source"];
  const body = rows.map((entry) =>
    [entry.id, entry.toolId, entry.domain, entry.date, entry.seconds, entry.source]
      .map(toCsvValue)
      .join(",")
  );
  return [headers.join(","), ...body].join("\n");
}

export async function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format") ?? "json";
  const supabase = await createServerSupabaseClient();
  let rows = demoUsage;

  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from("usage_events")
        .select("id,tool_id,domain,tracked_date,seconds,source")
        .eq("user_id", user.id)
        .order("tracked_date", { ascending: true });

      rows =
        data?.map((entry) => ({
          id: entry.id,
          toolId: entry.tool_id,
          domain: entry.domain,
          date: entry.tracked_date,
          seconds: entry.seconds,
          source: entry.source
        })) ?? [];
    }
  }

  if (format === "csv") {
    return new NextResponse(toCsv(rows), {
      headers: {
        "Content-Type": "text/csv"
      }
    });
  }

  return NextResponse.json(rows);
}
