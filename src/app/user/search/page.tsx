"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const CATS = ["Boarding", "Daycare", "Dog Walking", "Grooming", "Training", "Pet Taxi"];
const UNITS = [
  { label: "Per Day", value: "per_day" },
  { label: "Per Hour", value: "per_hour" },
  { label: "Per Visit", value: "per_visit" },
];

export default function UserSearchPage() {
  const [category, setCategory] = useState(CATS[0]);
  const [city, setCity] = useState("Bengaluru");
  const [unit, setUnit] = useState(UNITS[0].value);

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const priceKey = useMemo(() => {
    if (unit === "per_day") return "base_price_per_day";
    if (unit === "per_hour") return "base_price_per_hour";
    return "base_price_per_visit";
  }, [unit]);

  async function search() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("provider_search")
      .select("*")
      .eq("category", category)
      .ilike("city", `%${city}%`)
      .eq("is_active", true)
      .order("business_name", { ascending: true });

    setLoading(false);

    if (error) return setMsg(error.message);
    setRows(data || []);
  }

  useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Search care</h1>
        <p className="mt-1 text-sm text-white/70">
          Verified providers across India. Book safely in minutes.
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            <div className="text-white/70 mb-1">Service</div>
            <select
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            <div className="text-white/70 mb-1">City</div>
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none placeholder:text-white/40"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Bengaluru"
            />
          </label>

          <label className="text-sm">
            <div className="text-white/70 mb-1">Booking unit</div>
            <select
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {UNITS.map((u) => (
                <option key={u.value} value={u.value}>{u.label}</option>
              ))}
            </select>
          </label>
        </div>

        <button
          onClick={search}
          className="mt-4 rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95"
        >
          {loading ? "Searching…" : "Find Care Now"}
        </button>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>

      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Results</h2>

        {loading ? (
          <div className="mt-3 text-white/70">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="mt-3 text-white/70">No providers found.</div>
        ) : (
          <div className="mt-4 grid gap-3">
            {rows.map((r) => {
              // Assume startDate and endDate are selected elsewhere or use placeholders
              const startDate = new Date().toISOString().slice(0, 10); // Placeholder: today
              const endDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10); // Placeholder: tomorrow
              return (
                <div
                  key={r.provider_id + r.category}
                  className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 hover:border-sun/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{r.business_name}</div>
                      <div className="text-xs text-white/60">{r.city}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white/60">From</div>
                      <div className="text-sun font-semibold">
                        ₹{r[priceKey] ?? "—"}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-white/60">
                    Category: {r.category}
                  </div>
                    <Link
                      href={`/book/${r.provider_id}?unit=${unit}&start=${startDate}&end=${endDate}`}
                      className="mt-4 rounded-xl bg-gold px-4 py-3 text-ink font-semibold block text-center"
                    >
                      Book Now
                    </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
