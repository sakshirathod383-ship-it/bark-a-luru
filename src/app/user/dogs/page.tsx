"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type DogRow = {
  id: string;
  user_id: string;
  name: string;
  breed: string | null;
  age_years: number | null;
  gender: string | null;
  medical_notes: string | null;
};

export default function DogsPage() {
  const [loading, setLoading] = useState(true);
  const [dogs, setDogs] = useState<DogRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      setLoading(false);
      setMsg("Please login.");
      return;
    }

    const { data, error } = await supabase
      .from("dogs")
      .select("id,user_id,name,breed,age_years,gender,medical_notes")
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setDogs((data || []) as any);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">My Dogs</h1>
            <p className="mt-1 text-sm text-white/70">
              Add your dog profiles. This powers bookings + Doggie Locker.
            </p>
          </div>

          <Link
            href="/user/dogs/new"
            className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95"
          >
            + Add Dog
          </Link>
        </div>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="text-white/70">Loading…</div>
        ) : dogs.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-6 text-white/70">
            No dogs yet. Click <span className="text-sun font-semibold">Add Dog</span>.
          </div>
        ) : (
          dogs.map((d) => (
            <div
              key={d.id}
              className="rounded-3xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{d.name}</div>
                  <div className="mt-1 text-sm text-white/70">
                    {d.breed || "Breed not set"} • {d.age_years ?? "?"} yrs • {d.gender || "—"}
                  </div>
                  {d.medical_notes ? (
                    <div className="mt-2 text-sm text-white/70 whitespace-pre-wrap">
                      Notes: {d.medical_notes}
                    </div>
                  ) : null}
                </div>

                <Link
                  href={`/user/dogs/${d.id}`}
                  className="rounded-xl border border-white/10 bg-[rgba(0,29,61,0.35)] px-4 py-2 text-sm text-white/80 hover:border-sun/50"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
