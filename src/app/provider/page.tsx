"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

type ProviderRow = {
  id: string;
  is_verified: boolean;
  business_name: string;
  city: string | null;
  commission_percent: number;
};

type AvailRow = {
  id: string;
  day: string; // YYYY-MM-DD
  is_available: boolean;
  price_per_day: number | null;
  price_per_hour: number | null;
  price_per_visit: number | null;
};

function toISO(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function fromISO(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export default function ProviderDashboard() {
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderRow | null>(null);

  const [availMap, setAvailMap] = useState<Record<string, AvailRow>>({});
  const [selected, setSelected] = useState<Date[] | undefined>(undefined);

  const [bulkAvailable, setBulkAvailable] = useState(true);
  const [pDay, setPDay] = useState<string>("");
  const [pHour, setPHour] = useState<string>("");
  const [pVisit, setPVisit] = useState<string>("");

  const [saving, setSaving] = useState(false);

  const selectedISO = useMemo(() => (selected || []).map(toISO), [selected]);

  const blockedDates = useMemo(() => {
    return Object.values(availMap)
      .filter((r) => r.is_available === false)
      .map((r) => fromISO(r.day));
  }, [availMap]);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      setLoading(false);
      setMsg("Please login first.");
      return;
    }

    const { data: prov, error: pErr } = await supabase
      .from("providers")
      .select("id,is_verified,business_name,city,commission_percent")
      .eq("user_id", user.id)
      .single();

    if (pErr || !prov) {
      setLoading(false);
      setProvider(null);
      setMsg("Provider profile not found. Submit application and wait for approval.");
      return;
    }

    setProvider(prov as any);

    if (!(prov as any).is_verified) {
      setLoading(false);
      setMsg("Pending approval.");
      return;
    }

    const start = new Date();
    start.setDate(1);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 2);

    const { data: rows, error: aErr } = await supabase
      .from("provider_availability")
      .select("*")
      .eq("provider_id", (prov as any).id)
      .gte("day", toISO(start))
      .lte("day", toISO(end));

    if (aErr) {
      setLoading(false);
      setMsg(aErr.message);
      return;
    }

    const map: Record<string, AvailRow> = {};
    (rows || []).forEach((r: any) => {
      map[r.day] = r;
    });
    setAvailMap(map);

    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function applyBulk() {
    if (!provider) return;

    if (!selectedISO.length) {
      setMsg("Select dates on the calendar first.");
      return;
    }

    setSaving(true);
    setMsg(null);

    const payload = selectedISO.map((day) => ({
      provider_id: provider.id,
      day,
      is_available: bulkAvailable,
      price_per_day: pDay.trim() === "" ? null : Number(pDay),
      price_per_hour: pHour.trim() === "" ? null : Number(pHour),
      price_per_visit: pVisit.trim() === "" ? null : Number(pVisit),
    }));

    const { data, error } = await supabase
      .from("provider_availability")
      .upsert(payload, { onConflict: "provider_id,day" })
      .select();

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    const newMap = { ...availMap };
    (data || []).forEach((r: any) => {
      newMap[r.day] = r;
    });
    setAvailMap(newMap);

    setMsg("Saved ✅");
  }

  if (loading) return <div className="text-white/70">Loading…</div>;

  if (!provider || !provider.is_verified) {
    return (
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Provider Dashboard</h1>
        <p className="mt-2 text-white/70">Your dashboard is locked until admin approval.</p>
        <div className="mt-4 rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 text-sm text-white/75">
          {msg || "Pending approval"}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">{provider.business_name}</h1>
        <p className="mt-1 text-white/70 text-sm">
          {provider.city || "India"} • Commission: {provider.commission_percent}%
        </p>
        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Calendar</h2>
              <p className="text-sm text-white/70">Select multiple dates. Block days or set prices.</p>
            </div>
            <div className="text-xs text-white/60">{saving ? "Saving…" : "Ready"}</div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-3 overflow-auto">
            <DayPicker
              mode="multiple"
              selected={selected}
              onSelect={(days) => setSelected(days || [])}
              disabled={{ before: new Date() }}
              modifiers={{ blocked: blockedDates }}
              modifiersClassNames={{ blocked: "blockedDay" }}
            />
          </div>

          <div className="mt-3 text-sm text-white/70">
            Selected: <span className="text-sun font-semibold">{selectedISO.length} day(s)</span>
          </div>
        </div>

        <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
          <h2 className="text-lg font-semibold">Bulk edit</h2>
          <p className="mt-1 text-sm text-white/70">Apply to selected dates.</p>

          <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-3">
            <div className="text-sm text-white/80">Availability</div>
            <select
              className="h-10 rounded-xl bg-[rgba(0,29,61,0.9)] px-3 text-sm outline-none"
              value={bulkAvailable ? "available" : "blocked"}
              onChange={(e) => setBulkAvailable(e.target.value === "available")}
            >
              <option value="available">Available</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          <div className="mt-4 grid gap-3">
            <Input label="₹ / day (optional)" value={pDay} setValue={setPDay} />
            <Input label="₹ / hour (optional)" value={pHour} setValue={setPHour} />
            <Input label="₹ / visit (optional)" value={pVisit} setValue={setPVisit} />
          </div>

          <button
            onClick={applyBulk}
            className="mt-5 w-full rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95"
          >
            Apply to selected dates
          </button>

          <div className="mt-4 text-xs text-white/60">
            Tip: Block days you’re unavailable. Set prices for peak dates.
          </div>
        </div>
      </div>

      <ManageServices providerId={provider.id} />
      <ProviderBookings providerId={provider.id} />

      <style jsx global>{`
        .blockedDay {
          opacity: 0.45;
          text-decoration: line-through;
        }
        .rdp {
          --rdp-accent-color: #ffd60a;
          --rdp-background-color: rgba(255, 214, 10, 0.15);
          color: white;
        }
        .rdp-caption_label,
        .rdp-head_cell {
          color: rgba(255, 255, 255, 0.75);
        }
      `}</style>
    </div>
  );
}

/* -------------------- Manage Services -------------------- */

function ManageServices({ providerId }: { providerId: string }) {
  const CATS = ["Boarding", "Daycare", "Dog Walking", "Grooming", "Training", "Pet Taxi"];

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("provider_services")
      .select("*")
      .eq("provider_id", providerId)
      .order("category", { ascending: true });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    const existing = data || [];
    const map = new Map(existing.map((r: any) => [r.category, r]));
    const missing = CATS.filter((c) => !map.has(c));

    if (missing.length) {
      setSaving(true);

      const payload = missing.map((c) => ({
        provider_id: providerId,
        category: c,
        is_active: true,
      }));

      const { data: inserted, error: insErr } = await supabase
        .from("provider_services")
        .upsert(payload, { onConflict: "provider_id,category" })
        .select();

      setSaving(false);

      if (insErr) {
        setMsg(insErr.message);
        setRows(existing);
        return;
      }

      setRows([...(existing as any), ...(inserted as any)]);
      return;
    }

    setRows(existing);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  async function updateRow(id: string, patch: any) {
    setSaving(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("provider_services")
      .update(patch)
      .eq("id", id)
      .select()
      .single();

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setRows((prev) => prev.map((r) => (r.id === id ? data : r)));
  }

  if (loading) return <div className="text-white/70">Loading services…</div>;

  return (
    <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Manage Services</h2>
          <p className="text-sm text-white/70">Set base pricing. Calendar overrides these.</p>
        </div>
        <div className="text-xs text-white/60">{saving ? "Saving…" : "Ready"}</div>
      </div>

      {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}

      <div className="mt-4 grid gap-3">
        {rows.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-semibold">{r.category}</div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!r.is_active}
                  onChange={(e) => updateRow(r.id, { is_active: e.target.checked })}
                />
                <span className={r.is_active ? "text-emerald-200" : "text-red-200"}>
                  {r.is_active ? "Active" : "Off"}
                </span>
              </label>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <MiniPrice label="₹ / day" value={r.base_price_per_day} onSave={(v) => updateRow(r.id, { base_price_per_day: v })} />
              <MiniPrice label="₹ / hour" value={r.base_price_per_hour} onSave={(v) => updateRow(r.id, { base_price_per_hour: v })} />
              <MiniPrice label="₹ / visit" value={r.base_price_per_visit} onSave={(v) => updateRow(r.id, { base_price_per_visit: v })} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniPrice({
  label,
  value,
  onSave,
}: {
  label: string;
  value: number | null;
  onSave: (v: number | null) => void;
}) {
  const [local, setLocal] = useState<string>(value?.toString() || "");

  useEffect(() => {
    setLocal(value?.toString() || "");
  }, [value]);

  return (
    <div className="rounded-2xl border border-white/10 bg-[rgba(0,29,61,0.35)] p-3">
      <div className="text-xs text-white/60">{label}</div>
      <div className="mt-2 flex gap-2">
        <input
          className="h-10 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-3 text-sm outline-none placeholder:text-white/40"
          placeholder="Optional"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
        />
        <button
          className="h-10 rounded-xl bg-gold px-3 text-sm font-semibold text-ink hover:opacity-95"
          onClick={() => {
            const n = local.trim() === "" ? null : Number(local);
            onSave(Number.isFinite(n as any) ? (n as any) : null);
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
}

/* -------------------- Booking Requests -------------------- */

function ProviderBookings({ providerId }: { providerId: string }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false })
      .limit(30);

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  async function setStatus(id: string, status: "confirmed" | "rejected") {
    setActing(id);
    setMsg(null);

    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);

    setActing(null);

    if (error) {
      setMsg(error.message);
      return;
    }

    await load();
  }

  if (loading) return <div className="text-white/70">Loading bookings…</div>;

  const pending = rows.filter((r) => r.status === "pending");
  const others = rows.filter((r) => r.status !== "pending");

  return (
    <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Booking Requests</h2>
          <p className="text-sm text-white/70">Accept or reject pending bookings.</p>
        </div>
        <button
          className="rounded-xl border border-white/10 bg-[rgba(0,8,20,0.55)] px-4 py-2 text-sm text-white/80 hover:border-sun/50"
          onClick={load}
        >
          Refresh
        </button>
      </div>

      {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}

      <div className="mt-5">
        <div className="text-sm font-semibold text-sun">Pending ({pending.length})</div>

        {pending.length === 0 ? (
          <div className="mt-2 text-sm text-white/70">No pending requests.</div>
        ) : (
          <div className="mt-3 grid gap-3">
            {pending.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{b.service_category}</div>
                    <div className="text-xs text-white/65">
                      Unit: {b.booking_unit} • Total: ₹{b.total_price}
                    </div>
                    <div className="text-xs text-white/65">
                      Start: {new Date(b.start_ts).toLocaleString()}
                      {b.end_ts ? ` • End: ${new Date(b.end_ts).toLocaleString()}` : ""}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={acting === b.id}
                      onClick={() => setStatus(b.id, "confirmed")}
                      className="rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
                    >
                      Accept
                    </button>
                    <button
                      disabled={acting === b.id}
                      onClick={() => setStatus(b.id, "rejected")}
                      className="rounded-xl border border-red-400/40 bg-[rgba(0,8,20,0.55)] px-4 py-2 text-sm text-red-200 hover:border-red-300/60 disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <div className="text-sm font-semibold text-white/80">History</div>

        {others.length === 0 ? (
          <div className="mt-2 text-sm text-white/70">No booking history yet.</div>
        ) : (
          <div className="mt-3 grid gap-2">
            {others.slice(0, 10).map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold">{b.service_category}</div>
                  <div className="text-xs text-white/65">{b.status}</div>
                </div>
                <div className="text-xs text-white/65">
                  ₹{b.total_price} • {new Date(b.start_ts).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------- Input helper -------------------- */

function Input({
  label,
  value,
  setValue,
}: {
  label: string;
  value: string;
  setValue: (v: string) => void;
}) {
  return (
    <label className="text-sm">
      <div className="text-white/70 mb-1">{label}</div>
      <input
        className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none placeholder:text-white/40"
        placeholder="Leave empty if not needed"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </label>
  );
}