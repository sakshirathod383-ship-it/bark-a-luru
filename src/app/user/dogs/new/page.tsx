"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function NewDogPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [ageYears, setAgeYears] = useState("");
  const [gender, setGender] = useState("Female");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    setMsg(null);

    if (name.trim().length < 2) {
      setMsg("Name is required.");
      return;
    }

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) {
      setMsg("Please login.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("dogs").insert({
      user_id: user.id,
      name: name.trim(),
      breed: breed.trim() || null,
      age_years: ageYears.trim() === "" ? null : Number(ageYears),
      gender,
      medical_notes: notes.trim() || null,
    });

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    router.push("/user/dogs");
  }

  return (
    <div className="max-w-2xl">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Add Dog</h1>
        <p className="mt-1 text-sm text-white/70">
          Create a profile for your dog.
        </p>

        {msg && <div className="mt-3 text-sm text-white/80">{msg}</div>}

        <div className="mt-5 grid gap-4">
          <Field label="Dog name">
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lucky"
            />
          </Field>

          <Field label="Breed (optional)">
            <input
              className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              placeholder="e.g., Indie"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Age in years (optional)">
              <input
                className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
                placeholder="e.g., 2"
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
              placeholder="Allergies, food preferences, behavior notes…"
            />
          </Field>

          <button
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save dog"}
          </button>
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
