"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type Booking = {
  id: string;
  service: string;
  start_date: string;
  end_date: string | null;
  total_price: number;
  status: string;
};

export default function ProviderDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Not logged in");
      setLoading(false);
      return;
    }

    // Get provider linked to this user
    const { data: provider, error: pErr } = await supabase
      .from("providers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (pErr || !provider) {
      setError("Provider profile not found");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("provider_id", provider.id)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setBookings(data || []);
    }

    setLoading(false);
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-6">Provider Dashboard</h1>

      {/* BOOKINGS */}
      <section className="rounded-2xl border border-white/10 p-5 mb-6">
        <h2 className="text-xl font-semibold mb-3">Bookings</h2>

        {loading && <p className="text-white/70">Loading bookings…</p>}
        {error && <p className="text-red-300">{error}</p>}

        {!loading && bookings.length === 0 && (
          <p className="text-white/60">No bookings yet.</p>
        )}

        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-white/10 p-4 bg-black/30"
            >
              <div className="font-semibold">{b.service}</div>

              <div className="text-sm text-white/70">
                {b.start_date}
                {b.end_date ? ` → ${b.end_date}` : ""}
              </div>

              <div className="text-sm mt-1">₹{b.total_price}</div>

              <div className="text-xs mt-1 mb-3 text-white/60">
                Status: {b.status}
              </div>

              {b.status === "pending" && (
                <div className="flex gap-3">
                  <button
                    onClick={async () => {
                      await supabase
                        .from("bookings")
                        .update({ status: "confirmed" })
                        .eq("id", b.id);

                      loadBookings();
                    }}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                  >
                    Accept
                  </button>

                  <button
                    onClick={async () => {
                      await supabase
                        .from("bookings")
                        .update({ status: "rejected" })
                        .eq("id", b.id);

                      loadBookings();
                    }}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CALENDAR PLACEHOLDER */}
      <section className="rounded-2xl border border-white/10 p-5">
        <h2 className="text-xl font-semibold mb-2">Availability Calendar</h2>
        <p className="text-white/60">
          Calendar & pricing controls will appear here.
        </p>
      </section>
    </div>
  );
}
