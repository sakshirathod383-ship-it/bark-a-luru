"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";

type AppFull = {
  id: string;
  user_id: string;
  provider_type: string;
  business_name: string | null;
  city: string | null;
  address: string | null;
  about: string | null;
  service_categories: string[];
  booking_units: string[];
  aadhaar_number: string | null;
  gst_number: string | null;
  shop_license_number: string | null;
  certificates: string | null;
  verification_docs: any;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
};

export default function AdminProviderApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params as any)?.id as string; 
  console.log("DETAIL PAGE id =", id);

  if (!id) {
    return <div className="text-white/70">Missing application id in URL.</div>;
  }

  const [app, setApp] = useState<AppFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [commission, setCommission] = useState<string>("15");
  const [note, setNote] = useState<string>("");

  const canAct = useMemo(() => {
    return app?.status === "submitted";
  }, [app?.status]);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("provider_applications")
      .select("*")
      .eq("id", id)
      .single();

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setApp(data as any);
    setNote((data as any).review_note || "");
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function act(action: "approve" | "reject") {
    setActing(true);
    setMsg(null);

    const res = await fetch(`/api/admin/provider-applications/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        review_note: note,
        commission_percent: Number(commission),
      }),
    });

    const json = await res.json();
    setActing(false);

    if (!res.ok) {
      setMsg(json?.error || "Action failed");
      return;
    }

    setMsg(action === "approve" ? "Approved ✅" : "Rejected ✅");
    await load();
  }

  if (loading) return <div className="text-white/70">Loading…</div>;
  if (!app) return <div className="text-white/70">{msg || "Not found"}</div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <button
          className="text-sm text-sun hover:underline"
          onClick={() => router.push("/admin/provider-applications")}
        >
          ← Back to all applications
        </button>

        <h1 className="mt-3 text-2xl font-semibold">
          {app.business_name || "Provider Application"}
        </h1>

        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <span className="rounded-xl border border-white/10 bg-[rgba(0,8,20,0.55)] px-3 py-1">
            Status: <span className="text-sun">{app.status}</span>
          </span>
          <span className="rounded-xl border border-white/10 bg-[rgba(0,8,20,0.55)] px-3 py-1">
            Type: {app.provider_type}
          </span>
          <span className="rounded-xl border border-white/10 bg-[rgba(0,8,20,0.55)] px-3 py-1">
            City: {app.city || "—"}
          </span>
        </div>
      </div>

      {/* DETAILS */}
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Application details</h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Info label="Business / Name" value={app.business_name || "—"} />
          <Info label="City" value={app.city || "—"} />
          <Info label="Address" value={app.address || "—"} />
          <Info label="Services" value={(app.service_categories || []).join(", ") || "—"} />
          <Info label="Booking units" value={(app.booking_units || []).join(", ") || "—"} />

          <Info label="Aadhaar" value={app.aadhaar_number || "—"} />
          <Info label="GST" value={app.gst_number || "—"} />
          <Info label="Shop license" value={app.shop_license_number || "—"} />
          <Info label="Certificates" value={app.certificates || "—"} />
        </div>

        <div className="mt-4">
          <div className="text-sm text-white/70 mb-1">About</div>
          <div className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 text-sm text-white/80 whitespace-pre-wrap">
            {app.about || "—"}
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Decision</h2>
        <p className="mt-1 text-sm text-white/70">
          Approve or reject after verifying details & documents.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm">
            <div className="text-white/70 mb-1">Commission % for this provider</div>
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
              placeholder="e.g., 15"
              disabled={!canAct || acting}
            />
          </label>

          <label className="text-sm md:col-span-2">
            <div className="text-white/70 mb-1">Review note (optional)</div>
            <textarea
              className="min-h-[100px] w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 py-3 outline-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reason for approval/rejection…"
              disabled={acting}
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => act("approve")}
            disabled={!canAct || acting}
            className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
          >
            Approve
          </button>
          <button
            onClick={() => act("reject")}
            disabled={!canAct || acting}
            className="rounded-xl border border-red-400/40 bg-[rgba(0,8,20,0.55)] px-4 py-3 text-sm text-red-200 hover:border-red-300/60 disabled:opacity-60"
          >
            Reject
          </button>

          {msg && <div className="text-sm text-white/80 self-center">{msg}</div>}
          {!canAct && (
            <div className="text-xs text-white/60 self-center">
              You can approve/reject only when status is <span className="text-sun">submitted</span>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4">
      <div className="text-xs text-white/60">{label}</div>
      <div className="mt-1 text-sm text-white/85">{value}</div>
    </div>
  );
}
