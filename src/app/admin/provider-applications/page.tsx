"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type AppRow = {
  id: string;
  business_name: string | null;
  city: string | null;
  provider_type: string;
  status: string;
  submitted_at: string | null;
  created_at: string;
  service_categories: string[];
};

export default function AdminProviderApplicationsPage() {
  const [rows, setRows] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setMsg(null);

      // NOTE: For now this reads directly from client.
      // Later we will lock admin with server-only checks.
      const { data, error } = await supabase
        .from("provider_applications")
        .select(
          "id,business_name,city,provider_type,status,submitted_at,created_at,service_categories"
        )
        .order("created_at", { ascending: false });

      setLoading(false);

      if (error) {
        setMsg(error.message);
        return;
      }
      setRows((data as any) || []);
    })();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Provider Approvals</h1>
        <p className="mt-2 text-white/70 text-sm">
          Click an application to review full details and approve/reject.
        </p>
        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>

      {loading ? (
        <div className="text-white/70">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="text-white/70">No applications found.</div>
      ) : (
        <div className="grid gap-3">
          {rows.map((r) => (
            <Link
              key={r.id}
              href={`/admin/provider-applications/${r.id}`}
              className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 hover:border-sun/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {r.business_name || "(No name yet)"}
                  </div>
                  <div className="text-xs text-white/65">
                    {r.city || "—"} • {r.provider_type} •{" "}
                    {(r.service_categories || []).join(", ")}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-xl px-3 py-1 text-xs border ${
                      r.status === "approved"
                        ? "border-emerald-400/40 text-emerald-200"
                        : r.status === "rejected"
                        ? "border-red-400/40 text-red-200"
                        : r.status === "submitted"
                        ? "border-sun/40 text-sun"
                        : "border-white/10 text-white/70"
                    }`}
                  >
                    {r.status}
                  </span>
                  <span className="text-xs text-white/60">
                    {r.submitted_at ? "Submitted" : "Draft"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
