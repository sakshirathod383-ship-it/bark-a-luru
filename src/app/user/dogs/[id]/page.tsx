"use client";

import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditDogPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params as any)?.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [ageYears, setAgeYears] = useState("");
  const [gender, setGender] = useState("Female");
  const [notes, setNotes] = useState("");

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase
      .from("dogs")
      .select("*")
      .eq("id", id)
      .single();

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setName(data.name || "");
    setBreed(data.breed || "");
    setAgeYears(data.age_years?.toString() || "");
    setGender(data.gender || "Female");
    setNotes(data.medical_notes || "");
  }

  useEffect(() => {
    if (id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function save() {
    setMsg(null);

    if (name.trim().length < 2) {
      setMsg("Name is required.");
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("dogs")
      .update({
        name: name.trim(),
        breed: breed.trim() || null,
        age_years: ageYears.trim() === "" ? null : Number(ageYears),
        gender,
        medical_notes: notes.trim() || null,
      })
      .eq("id", id);

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setMsg("Saved ✅");
  }

  async function remove() {
    if (!confirm("Delete this dog?")) return;

    setSaving(true);
    setMsg(null);

    const { error } = await supabase.from("dogs").delete().eq("id", id);

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    router.push("/user/dogs");
  }

  if (loading) return <div className="text-white/70">Loading…</div>;

  return (
    <div className="max-w-2xl">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <button
          className="text-sm text-sun hover:underline"
          onClick={() => router.push("/user/dogs")}
        >
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-semibold">Edit Dog</h1>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}

        <div className="mt-5 grid gap-4">
          <Field label="Dog name">
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>

          <Field label="Breed (optional)">
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Age in years (optional)">
              <input
                className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
              />
            </Field>

            <Field label="Gender">
              <select
                className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option>Female</option>
                <option>Male</option>
              </select>
            </Field>
          </div>

          <Field label="Medical notes (optional)">
            <textarea
              className="min-h-[110px] w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 py-3 outline-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={save}
              disabled={saving}
              className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>

            <button
              onClick={remove}
              disabled={saving}
              className="rounded-xl border border-red-400/40 bg-[rgba(0,8,20,0.55)] px-4 py-3 text-sm text-red-200 hover:border-red-300/60 disabled:opacity-60"
            >
              Delete dog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: any }) {
  return (
    <label className="text-sm">
      <div className="text-white/70 mb-1">{label}</div>
      {children}
    </label>
  );
}
