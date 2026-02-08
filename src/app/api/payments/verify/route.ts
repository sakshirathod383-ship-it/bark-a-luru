import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

// This is a placeholder for Razorpay payment verification logic
// Replace with your actual verification logic

export async function POST(req: Request) {
  const body = await req.json();
  const { bookingId, paymentIsValid } = body;

  if (paymentIsValid) {
    // 1️⃣ Mark payment as paid and auto-confirm
    await supabase
      .from("bookings")
      .update({
        payment_status: "paid",
        status: "confirmed", // ✅ AUTO CONFIRM
      })
      .eq("id", bookingId);

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false }, { status: 400 });
}
