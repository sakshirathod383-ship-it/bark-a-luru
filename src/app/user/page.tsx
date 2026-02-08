"use client";

import Link from "next/link";

export default function UserDashboard() {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">Welcome, Dog Parent 🐾</h1>
        <p className="mt-1 text-sm text-white/70">
          Manage your dogs, store health documents in Doggie Locker, and book trusted care.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card
          title="My Dogs"
          desc="Add your dog profiles (name, breed, age, notes)."
          href="/user/dogs"
          cta="Manage Dogs"
        />
        <Card
          title="Doggie Locker"
          desc="Store prescriptions, bills, vaccinations & travel certificates."
          href="/user/doggielocker"
          cta="Open Locker"
        />
        <Card
          title="Book a Service"
          desc="Find verified providers near you and book securely."
          href="/search"
          cta="Search Providers"
        />
      </div>

      <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Upcoming bookings</h2>
        <p className="mt-1 text-sm text-white/70">
          (Next step: we will show your bookings here.)
        </p>
      </div>
    </div>
  );
}

function Card({
  title,
  desc,
  href,
  cta,
}: {
  title: string;
  desc: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[rgba(0,8,20,0.55)] p-5 shadow-lg">
      <div className="text-lg font-semibold">{title}</div>
      <div className="mt-1 text-sm text-white/70">{desc}</div>
      <Link
        href={href}
        className="mt-4 inline-flex rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:opacity-95"
      >
        {cta}
      </Link>
    </div>
  );
}
