"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

const CATEGORY_OPTIONS = ["Boarding", "Daycare", "Dog Walking", "Grooming", "Training", "Pet Taxi"];

export default function ProviderOnboarding() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [appId, setAppId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("draft");

  const [providerType, setProviderType] = useState("individual");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [about, setAbout] = useState("");

  const [cats, setCats] = useState<string[]>([]);
  const [aadhaar, setAadhaar] = useState("");
  const [gst, setGst] = useState("");
  const [shopLicense, setShopLicense] = useState("");
  const [certs, setCerts] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) {
        setMsg("Please login first.");
        setLoading(false);
        return;
      }

      // load existing application if any
      const { data: apps } = await supabase
        .from("provider_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);


      if (apps && apps.length > 0) {
        const a = apps[0];
        setAppId(a.id);
        setStatus(a.status);
        setProviderType(a.provider_type || "individual");
        setBusinessName(a.business_name || "");
        setCity(a.city || "");
        setAddress(a.address || "");
        setAbout(a.about || "");
        setCats(a.service_categories || []);
        setAadhaar(a.aadhaar_number || "");
        setGst(a.gst_number || "");
        setShopLicense(a.shop_license_number || "");
        setCerts(a.certificates || "");

        // 🚀 If approved → unlock dashboard
        if (a.status === "approved") {
          router.replace("/provider");
          return;
        }
      }

      setLoading(false);
    })();
  }, []);

  function toggleCat(c: string) {
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function saveDraft() {
    setSaving(true);
    setMsg(null);

    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) {
      setSaving(false);
      setMsg("Please login first.");
      return;
    }

    const payload: any = {
      user_id: user.id,
      provider_type: providerType,
      business_name: businessName,
      city,
      address,
      about,
      service_categories: cats,
      aadhaar_number: aadhaar,
      gst_number: gst,
      shop_license_number: shopLicense,
      certificates: certs,
      status: "draft",
    };

    const { data: saved, error } = appId
      ? await supabase.from("provider_applications").update(payload).eq("id", appId).select().single()
      : await supabase.from("provider_applications").insert(payload).select().single();

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setAppId(saved.id);
    setStatus(saved.status);
    setMsg("Saved.");
  }

  async function submit() {
    setSaving(true);
    setMsg(null);

    if (!appId) {
      await saveDraft();
    }

    const { error } = await supabase
      .from("provider_applications")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", appId);

    setSaving(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setStatus("submitted");
    setMsg("Submitted for admin approval ✅");
  }

  if (loading) return <div className="text-white/70">Loading...</div>;

  return (
    <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <h1 className="text-2xl font-semibold">Provider Onboarding</h1>
      <p className="mt-2 text-white/70">
        Status: <span className="text-sun font-semibold">{status}</span>
      </p>

      {status !== "draft" && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-4 text-sm text-white/75">
          You’ve submitted your application. You can edit after rejection, or once approved your dashboard will unlock.
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          <div className="text-white/70 mb-1">Provider type</div>
          <select
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={providerType}
            onChange={(e) => setProviderType(e.target.value)}
            disabled={status !== "draft"}
          >
            <option value="individual">Individual</option>
            <option value="business">Business</option>
          </select>
        </label>

        <label className="text-sm">
          <div className="text-white/70 mb-1">Business / Profile name</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm">
          <div className="text-white/70 mb-1">City</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm md:col-span-2">
          <div className="text-white/70 mb-1">Address</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm md:col-span-2">
          <div className="text-white/70 mb-1">About</div>
          <textarea
            className="min-h-[110px] w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 py-3 outline-none"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>
      </div>

      <div className="mt-6">
        <div className="text-sm text-white/70 mb-2">Services you offer</div>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCat(c)}
              disabled={status !== "draft"}
              className={`rounded-xl px-3 py-2 text-sm border ${
                cats.includes(c)
                  ? "bg-gold text-ink border-gold"
                  : "bg-[rgba(0,8,20,0.55)] text-white border-white/10 hover:border-sun/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          <div className="text-white/70 mb-1">Aadhaar number</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={aadhaar}
            onChange={(e) => setAadhaar(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm">
          <div className="text-white/70 mb-1">GST number (if applicable)</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={gst}
            onChange={(e) => setGst(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm">
          <div className="text-white/70 mb-1">Shop license number</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={shopLicense}
            onChange={(e) => setShopLicense(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>

        <label className="text-sm">
          <div className="text-white/70 mb-1">Certificates (text)</div>
          <input
            className="h-12 w-full rounded-xl bg-[rgba(0,29,61,0.9)] px-4 outline-none"
            value={certs}
            onChange={(e) => setCerts(e.target.value)}
            disabled={status !== "draft"}
          />
        </label>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          onClick={saveDraft}
          disabled={saving || status !== "draft"}
          className="rounded-xl bg-[rgba(0,8,20,0.55)] px-4 py-3 text-sm border border-white/10 hover:border-sun/50 disabled:opacity-60"
        >
          Save Draft
        </button>

        <button
          onClick={submit}
          disabled={saving || status !== "draft"}
          className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95 disabled:opacity-60"
        >
          Submit for Approval
        </button>

        {msg && <div className="text-sm text-white/80 self-center">{msg}</div>}
      </div>
    </div>
  );
}
