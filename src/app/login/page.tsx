"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onLogin() {
    setLoading(true);
    setMsg(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      setMsg(error.message);
      return;
    }

    // after login, check profile role
    const user = data.user;
    if (!user) {
      setLoading(false);
      setMsg("Login failed. Try again.");
      return;
    }

    const { data: profile, error: pErr } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    setLoading(false);

    if (pErr || !profile) {
      router.push("/role");
      return;
    }

    if (profile.role === "provider") router.push("/provider/onboarding");
    else if (profile.role === "admin") router.push("/admin");
    else router.push("/user");
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <h1 className="text-2xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-white/70 text-sm">
        Log in to manage bookings and DoggieLocker.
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
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={onLogin}
          disabled={loading}
          className="h-12 w-full rounded-xl bg-gold text-ink font-semibold hover:opacity-95 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>

        {msg && <div className="text-sm text-white/80">{msg}</div>}

        <div className="text-sm text-white/70">
          New here?{" "}
          <Link className="text-sun hover:underline" href="/signup">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
