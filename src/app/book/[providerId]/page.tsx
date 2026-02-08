"use client";

import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";

// helper
function daysBetween(start: Date, end: Date) {
  const ms = 1000 * 60 * 60 * 24;
  return Math.max(
    1,
    Math.round(
      (new Date(end.toDateString()).getTime() -
        new Date(start.toDateString()).getTime()) / ms
    )
  );
}


// TEMP – replace with real state later
const price = 500;
const unit = "per_day";
const provider_id = "provider-id";


export default function BookProviderPage() {
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const totalPrice = useMemo(() => {
    if (!startDate || !endDate) return null;
    if (unit === "per_day") {
      return daysBetween(new Date(startDate), new Date(endDate)) * price;
    }
    if (unit === "per_hour") {
      const hrs =
        (new Date(endDate).getTime() - new Date(startDate).getTime()) /
        (1000 * 60 * 60);
      return Math.ceil(hrs) * price;
    }
    if (unit === "per_visit") return price;
    return null;
  }, [startDate, endDate]);

  async function handleBookNow() {
    if (!totalPrice || !startDate || !endDate) return;

    // 1️⃣ Get logged-in user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first");
      return;
    }

    // 2️⃣ START PAYMENT (mock for now)
    const paymentSuccess = window.confirm(
      `Pay ₹${totalPrice} to confirm booking`
    );

    if (!paymentSuccess) {
      alert("Payment cancelled. Booking not created.");
      return;
    }

    // 3️⃣ PAYMENT SUCCESS → CREATE BOOKING
    const { error } = await supabase.from("bookings").insert({
      user_id: user.id,
      provider_id,
      service: unit,
      start_ts: startDate,   // ✅ MATCH DB
      end_ts: endDate,       // ✅ MATCH DB
      total_price: totalPrice,
      status: "confirmed",
      paid_at: new Date().toISOString(),
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Booking confirmed!");
    window.location.href = "/user/dashboard";
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-black/40 rounded-xl mt-10">
      <h1 className="text-2xl font-bold mb-4">Confirm Booking</h1>

      {/* STEP 2: Date Inputs */}
      <div className="mt-4 space-y-3">
        <label className="block text-sm text-white/70">
          Start date
          <input
            type="date"
            className="mt-1 w-full rounded-lg bg-black/40 px-3 py-2"
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>

        <label className="block text-sm text-white/70">
          End date
          <input
            type="date"
            className="mt-1 w-full rounded-lg bg-black/40 px-3 py-2"
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </div>

      {/* STEP 3: Show price only if dates exist */}
      {totalPrice !== null && (
        <div className="text-lg font-semibold mt-4">
          Total: ₹{totalPrice}
        </div>
      )}

      {/* STEP 4: Disable pay button until dates selected */}
      <button
        onClick={handleBookNow}
        disabled={!startDate || !endDate}
        className="w-full rounded-xl bg-gold px-4 py-3 mt-6 disabled:opacity-50 font-semibold text-ink"
      >
        Pay & Book Now
      </button>
    </div>
  );
}
