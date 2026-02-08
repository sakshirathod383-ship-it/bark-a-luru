import Link from "next/link";

export default function AdminDashboard() {
  return (
    <div className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 shadow-lg">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <p className="mt-2 text-white/70">
        Manage approvals, bookings, policies and platform controls.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/provider-applications"
          className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink hover:opacity-95"
        >
          Provider Approvals
        </Link>
      </div>
    </div>
  );
}
