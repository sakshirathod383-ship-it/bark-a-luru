"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSignup() {
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setMsg("Signup successful! Please login now.");
    setTimeout(() => router.push("/login"), 800);
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <p className="mt-1 text-white/70 text-sm">
        Join Bark-A-Luru and book trusted pet care.
      </p>

      <div className="mt-6 space-y-3">
        <input
          className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none placeholder:text-white/50"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none placeholder:text-white/50"
          placeholder="Password (min 6 chars)"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={onSignup}
          disabled={loading}
          className="h-12 w-full rounded-xl bg-gold text-ink font-semibold hover:opacity-95 disabled:opacity-60"
        >
          {loading ? "Creating..." : "Sign up"}
        </button>

        {msg && <div className="text-sm text-white/80">{msg}</div>}

        <div className="text-sm text-white/70">
          Already have an account?{" "}
          <Link className="text-sun hover:underline" href="/login">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
