"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DoggieLockerPage() {
  const [dogs, setDogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      setMsg("Please login.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("dogs")
      .select("id,name")
      .order("created_at", { ascending: true });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setDogs(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Doggie Locker 🐶🔐</h1>
        <p className="mt-1 text-sm text-white/70">
          Securely store medical documents for each dog.
        </p>
      </div>

      {msg && <div className="text-white/80">{msg}</div>}

      <div className="grid gap-3">
        {loading ? (
          <div className="text-white/70">Loading…</div>
        ) : dogs.length === 0 ? (
          <div className="text-white/70">Add a dog first.</div>
        ) : (
          dogs.map((d) => (
            <div
              key={d.id}
              className="rounded-3xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="text-lg font-semibold">{d.name}</div>
                <Link
                  href={`/user/doggielocker/${d.id}`}
                  className="rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:opacity-95"
                >
                  Open Locker
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
