"use client";

import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RolePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function setRole(role: "user" | "provider") {
    setLoading(true);
    setMsg(null);

    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (!user) {
      setLoading(false);
      setMsg("Please login first.");
      router.push("/login");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", user.id);

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    if (role === "provider") router.push("/provider/onboarding");
    else router.push("/user");
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <h1 className="text-2xl font-semibold">Choose your role</h1>
      <p className="mt-1 text-white/70 text-sm">
        This decides what dashboard you see.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => setRole("user")}
          disabled={loading}
          className="rounded-3xl bg-[rgba(0,8,20,0.6)] p-5 text-left border border-white/10 hover:border-sun/50"
        >
          <div className="text-sun font-semibold">Dog Parent</div>
          <div className="mt-2 text-sm text-white/70">
            Book services, manage your dogs, use DoggieLocker.
          </div>
        </button>

        <button
          onClick={() => setRole("provider")}
          disabled={loading}
          className="rounded-3xl bg-[rgba(0,8,20,0.6)] p-5 text-left border border-white/10 hover:border-sun/50"
        >
          <div className="text-sun font-semibold">Service Provider</div>
          <div className="mt-2 text-sm text-white/70">
            Apply, get verified, manage bookings & calendar.
          </div>
        </button>
      </div>

      {msg && <div className="mt-4 text-sm text-white/80">{msg}</div>}
    </div>
  );
}
