"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export default function UserDashboard() {
  const [email, setEmail] = useState<string | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Razorpay script loader
  function loadRazorpay(): Promise<boolean> {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  // Payment handler for booking payment (STEP 5)
  async function handlePayNow(bookingId: string) {
    console.log("Paying for booking:", bookingId);

    const { data, error } = await supabase
      .from("bookings")
      .update({
        paid_at: new Date().toISOString(),
        status: "confirmed",
      })
      .eq("id", bookingId)
      .select()
      .single();

    if (error) {
      console.error("Payment update error:", error);
      alert(error.message);
      return;
    }

    console.log("Updated booking:", data);

    alert("Payment successful!");
    await loadBookings(); // force refresh from DB
  }

  // Helper to reload bookings after payment
  async function loadBookings() {
    setLoadingBookings(true);
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });
      setBookings(data || []);
    }
    setLoadingBookings(false);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      if (data.user) {
        supabase
          .from("bookings")
          .select(`
            id,
            service_category,
            booking_unit,
            start_ts,
            end_ts,
            total_price,
            status,
            payment_status,
            providers (
              business_name,
              city
            )
          `)
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false })
          .then(({ data }) => {
            setBookings(data || []);
            setLoadingBookings(false);
          });
      } else {
        setLoadingBookings(false);
      }
    });
  }, []);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">User Dashboard</h1>

      <p className="mt-2 text-white/70">
        Welcome{email ? `, ${email}` : ""} 👋
      </p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-[rgba(0,29,61,0.35)] p-4">
        {loadingBookings ? (
          <div className="text-white/70">Loading bookings…</div>
        ) : bookings.length === 0 ? (
          <div className="text-white/70">No bookings yet.</div>
        ) : (
          <div className="mt-4 grid gap-3">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-white/10 bg-black/30 p-4"
              >
                <div className="font-semibold">
                  {b.service_category} — ₹{b.total_price}
                </div>

                <div className="text-sm text-white/70">
                  {b.city}
                </div>

                <div className="text-sm text-white/70">
                  {new Date(b.start_ts).toLocaleDateString()}
                  {b.end_ts ? ` → ${new Date(b.end_ts).toLocaleDateString()}` : ""}
                </div>

                {b.paid_at ? (
                  <div className="mt-2 text-sm font-semibold text-green-400">
                    ✅ Payment Successful
                  </div>
                ) : (
                  <>
                    <div className="mt-2 text-sm font-semibold text-yellow-300">
                      ⏳ Payment Pending
                    </div>
                    <button
                      onClick={() => handlePayNow(b.id)}
                      className="mt-3 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ink hover:opacity-90"
                    >
                      Pay Now
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
