"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

type Row = {
  id: string;
  dog_id: string;
  document_type: string;
  file_url: string;
  approved: boolean;
  created_at: string;
};

export default function AdminDoggieLockerPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setMsg(null); // ✅ clear old errors FIRST

    const { data, error } = await supabase
      .from("doggie_locker")
      .select("id,dog_id,document_type,file_url,approved,created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setRows(data || []);
    setMsg(null); // ✅ clear again after successful load
  }

  async function act(docId: string, action: "approve" | "reject") {
    setActing(docId);
    setMsg(null);

    // ✅ IMPORTANT: must include docId in the URL
    const res = await fetch(`/api/admin/doggie-locker/${docId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });

    const json = await res.json();
    setActing(null);

    if (!res.ok) {
      setMsg(json?.error || "Failed");
      return;
    }

    setMsg(null); // ✅ clear old error
    await load();
  }

  async function openDoc(path: string) {
    setMsg(null);

    const { data, error } = await supabase.storage
      .from("doggie-locker")
      .createSignedUrl(path, 60 * 10);

    if (error) return setMsg(error.message);

    window.open(data.signedUrl, "_blank");
  }

  useEffect(() => {
    setMsg(null); // clear any stale dev-state message
    load();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Doggie Locker Review</h1>
        <p className="mt-1 text-sm text-white/70">
          Approve travel certificates & verify uploaded documents.
        </p>
        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>

      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        {loading ? (
          <div className="text-white/70">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="text-white/70">No documents found.</div>
        ) : (
          <div className="grid gap-3">
            {rows.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold capitalize">{r.document_type}</div>
                    <div className="text-xs text-white/60">
                      {r.approved ? "Approved ✅" : "Not approved"} •{" "}
                      {new Date(r.created_at).toDateString()}
                    </div>

                    <button
                      onClick={() => openDoc(r.file_url)}
                      className="mt-2 text-sm text-sun hover:underline"
                    >
                      Open document
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={acting === r.id}
                      onClick={() => act(r.id, "approve")}
                      className="rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
                    >
                      Approve
                    </button>

                    <button
                      disabled={acting === r.id}
                      onClick={() => act(r.id, "reject")}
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
    </div>
  );
}