import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  const { docId } = await context.params;

  if (!docId) {
    return NextResponse.json(
      { error: "Missing docId" },
      { status: 400 }
    );
  }

  try {
    const supabase = adminClient();
    const { action } = await req.json(); // "approve" | "reject"

    const { error } = await supabase
      .from("doggie_locker")
      .update({
        status: action === "approve" ? "approved" : "rejected",
      })
      .eq("id", docId);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}
