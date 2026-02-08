import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

export async function POST(
  req: Request,
  { params }: { params: { docId: string } }
) {
  try {
    const supabase = adminClient();
    const { action } = await req.json(); // "approve" | "reject"

    if (!params.docId) {
      return NextResponse.json({ error: "Missing docId" }, { status: 400 });
    }

    const approved = action === "approve";

    const { data, error } = await supabase
      .from("doggie_locker")
      .update({ approved })
      .eq("id", params.docId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || "Server error" },
      { status: 500 }
    );
  }
}
