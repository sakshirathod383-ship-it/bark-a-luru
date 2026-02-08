import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "ENV ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  return createClient(url, serviceKey, { auth: { persistSession: false } });
}


export async function POST(
  request: Request,
  context: { params?: { id?: string } }
) {
  try {
    // Try params first, fallback to URL parsing (Turbopack can drop params in dev sometimes)
    const url = new URL(request.url);
    const idFromUrl = url.pathname.split("/").pop(); // last part of /api/.../<id>
    const id = context?.params?.id || idFromUrl;

    console.log("API pathname:", url.pathname);
    console.log("API id:", id);

    if (!id || id === "route.ts" || id === "provider-applications") {
      return NextResponse.json(
        { error: "Missing provider application id" },
        { status: 400 }
      );
    }

    const supabase = adminClient();
    const { action, review_note, commission_percent } = await request.json();

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const { data: app, error: fetchErr } = await supabase
      .from("provider_applications")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !app) {
      return NextResponse.json(
        { error: fetchErr?.message || "Application not found" },
        { status: 404 }
      );
    }

    if (action === "approve") {
      const { error: upsertErr } = await supabase
        .from("providers")
        .upsert(
          {
            user_id: app.user_id,
            provider_type: app.provider_type,
            business_name: app.business_name || "Provider",
            city: app.city,
            address: app.address,
            about: app.about,
            service_categories: app.service_categories,
            is_verified: true,
            commission_percent: Number(commission_percent) || 15,
          },
          { onConflict: "user_id" }
        );

      if (upsertErr) {
        return NextResponse.json({ error: upsertErr.message }, { status: 400 });
      }

      const { error: updateErr } = await supabase
        .from("provider_applications")
        .update({
          status: "approved",
          reviewed_at: new Date().toISOString(),
          review_note: review_note || null,
        })
        .eq("id", id);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 400 });
      }

      return NextResponse.json({ ok: true });
    }

    const { error: rejErr } = await supabase
      .from("provider_applications")
      .update({
        status: "rejected",
        reviewed_at: new Date().toISOString(),
        review_note: review_note || null,
      })
      .eq("id", id);

    if (rejErr) {
      return NextResponse.json({ error: rejErr.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Server error" },
      { status: 500 }
    );
  }
}