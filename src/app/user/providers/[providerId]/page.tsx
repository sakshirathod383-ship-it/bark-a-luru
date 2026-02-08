"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

export default function ProviderDetailPage() {
  const { providerId } = useParams<{ providerId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = searchParams.get("category") || "";
  const unit = searchParams.get("unit") || "per_day";

  const [provider, setProvider] = useState<any>(null);
  const [price, setPrice] = useState<number | null>(null);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setMsg(null);

    if (!providerId) {
      setMsg("Missing provider id");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("provider_search")
      .select("*")
      .eq("provider_id", providerId)
      .eq("category", category)
      .single();

    setLoading(false);

    if (error || !data) {
      setMsg("Provider not found");
      return;
    }

    setProvider(data);

    if (unit === "per_day") setPrice(data.base_price_per_day);
    if (unit === "per_hour") setPrice(data.base_price_per_hour);
    if (unit === "per_visit") setPrice(data.base_price_per_visit);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  async function book() {
    setMsg(null);

    if (!start) return setMsg("Please select a start date/time");
    if (unit !== "per_visit" && !end) return setMsg("Please select an end date/time");
    if (!price) return setMsg("Pricing not available");

    setActing(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      setActing(false);
      return setMsg("Please login first");
    }

    const { error } = await supabase.from("bookings").insert({
      user_id: user.id,
      provider_id: providerId,
      service_category: category,
      booking_unit: unit,
      start_ts: start,
      end_ts: unit === "per_visit" ? null : end,
      total_price: price,
      status: "pending",
    });

    setActing(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    router.push("/user/dashboard");
  }

  if (loading) return <div className="text-white/70">Loading…</div>;

  if (!provider)
    return (
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        {msg || "Not found"}
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">{provider.business_name}</h1>
        <p className="mt-1 text-sm text-white/70">{provider.city}</p>

        <div className="mt-3 text-sm text-white/80">
          Service: <span className="text-sun">{category}</span>
        </div>
        <div className="text-sm text-white/80">
          Unit: <span className="text-sun">{unit}</span>
        </div>

        <div className="mt-3 text-lg font-semibold text-sun">
          ₹{price ?? "—"}
        </div>
      </div>

      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Booking details</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            <div className="text-white/70 mb-1">Start</div>
            <input
              type="datetime-local"
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>

          {unit !== "per_visit" && (
            <label className="text-sm">
              <div className="text-white/70 mb-1">End</div>
              <input
                type="datetime-local"
                className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          )}
        </div>

        <button
          onClick={book}
          disabled={acting}
          className="mt-5 w-full rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
        >
          {acting ? "Booking…" : "Book Now"}
        </button>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>
    </div>
  );
}
