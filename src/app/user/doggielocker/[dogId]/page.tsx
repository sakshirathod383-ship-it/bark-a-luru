"use client";

import { supabase } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type DocRow = {
  id: string;
  dog_id: string;
  document_type: string;
  file_url: string; // storage path
  approved: boolean;
  created_at: string;
};

export default function DogLockerDetail() {
  const params = useParams();
  const dogId = (params as any).dogId as string;

  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState("vaccination");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("doggie_locker")
      .select("id,dog_id,document_type,file_url,approved,created_at")
      .eq("dog_id", dogId)
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setDocs((data || []) as any);
  }

  async function upload() {
    if (!file) return setMsg("Select a file first.");

    setBusy(true);
    setMsg(null);

    const path = `${dogId}/${Date.now()}-${file.name}`;

    const { error: upErr } = await supabase.storage
      .from("doggie-locker")
      .upload(path, file, { upsert: false });

    if (upErr) {
      setBusy(false);
      return setMsg(upErr.message);
    }

    const { error: dbErr } = await supabase.from("doggie_locker").insert({
      dog_id: dogId,
      document_type: type,
      file_url: path, // store path
      approved: false,
    });

    setBusy(false);

    if (dbErr) return setMsg(dbErr.message);

    setFile(null);
    setMsg("Uploaded ✅");
    await load();
  }

  async function openDoc(path: string) {
    setBusy(true);
    setMsg(null);

    const { data, error } = await supabase.storage
      .from("doggie-locker")
      .createSignedUrl(path, 60 * 10); // 10 minutes

    setBusy(false);

    if (error) return setMsg(error.message);

    window.open(data.signedUrl, "_blank");
  }

  useEffect(() => {
    if (dogId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dogId]);

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Doggie Locker</h1>
        <p className="mt-1 text-sm text-white/70">
          Private storage. Only you can open files (signed link).
        </p>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}

        <div className="mt-5 grid gap-3">
          <label className="text-sm">
            <div className="text-white/70 mb-1">Document type</div>
            <select
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={busy}
            >
              <option value="vaccination">Vaccination</option>
              <option value="prescription">Prescription</option>
              <option value="bill">Vet Bill</option>
              <option value="travel">Travel Certificate</option>
            </select>
          </label>

          <label className="text-sm">
            <div className="text-white/70 mb-1">Choose file</div>
            <input
              type="file"
              className="block w-full text-sm text-white/70"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              disabled={busy}
            />
          </label>

          <button
            onClick={upload}
            disabled={busy}
            className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
          >
            {busy ? "Working…" : "Upload document"}
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <div className="flex items-end justify-between">
          <h2 className="text-lg font-semibold">Documents</h2>
          <button
            onClick={load}
            className="rounded-xl border border-white/10 bg-[rgba(0,8,20,0.55)] px-4 py-2 text-sm text-white/80 hover:border-sun/50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 grid gap-3">
          {loading ? (
            <div className="text-white/70">Loading…</div>
          ) : docs.length === 0 ? (
            <div className="text-white/70">No documents yet.</div>
          ) : (
            docs.map((d) => (
              <button
                key={d.id}
                onClick={() => openDoc(d.file_url)}
                disabled={busy}
                className="text-left rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 text-sm text-white/80 hover:border-sun/50 disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold capitalize">{d.document_type}</div>
                  <div className="text-xs text-white/60">
                    {d.approved ? "Approved" : "Not approved"}
                  </div>
                </div>
                <div className="mt-1 text-xs text-white/60">
                  Uploaded {new Date(d.created_at).toDateString()}
                </div>
                <div className="mt-1 text-xs text-white/50">
                  Click to open securely (10-min signed link)
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
