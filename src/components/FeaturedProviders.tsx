type ProviderCard = {
  id: string;
  name: string;
  city: string;
  services: string[];
  rating: number;
  priceFrom: number;
  distanceKm: number;
};

const MOCK: ProviderCard[] = [
  { id: "p1", name: "PawHaven Home Boarding", city: "Bengaluru", services: ["Boarding", "Daycare"], rating: 4.8, priceFrom: 899, distanceKm: 2.1 },
  { id: "p2", name: "Golden Groom Studio", city: "Mumbai", services: ["Grooming"], rating: 4.7, priceFrom: 699, distanceKm: 3.4 },
  { id: "p3", name: "CalmLeash Walkers", city: "Delhi", services: ["Dog Walking", "Training"], rating: 4.6, priceFrom: 299, distanceKm: 1.8 },
  { id: "p4", name: "Ride4Paws Taxi", city: "Hyderabad", services: ["Pet Taxi"], rating: 4.5, priceFrom: 399, distanceKm: 5.2 },
];

export default function FeaturedProviders() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Featured providers</h2>
          <p className="text-sm text-white/70">
            Verified, rated, and ready — book without the stress.
          </p>
        </div>

        {/* Filters (UI only for now) */}
        <div className="flex flex-wrap gap-2">
          {["Distance", "Rating", "Price"].map((t) => (
            <button
              key={t}
              className="rounded-xl bg-[rgba(0,8,20,0.55)] px-3 py-2 text-sm border border-white/10 hover:border-sun/50"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MOCK.map((p) => (
          <div
            key={p.id}
            className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-5 shadow-lg hover:bg-[rgba(0,29,61,0.5)] transition"
          >
            <div className="aspect-[4/3] w-full rounded-2xl bg-gradient-to-br from-[rgba(0,53,102,0.75)] to-[rgba(0,29,61,0.35)]" />
            <div className="mt-4 flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-white/65">{p.city}</div>
              </div>
              <div className="rounded-xl bg-[rgba(0,8,20,0.55)] px-2 py-1 text-xs">
                ⭐ {p.rating.toFixed(1)}
              </div>
            </div>

            <div className="mt-2 text-xs text-white/70">
              {p.services.join(" • ")}
            </div>

            <div className="mt-3 flex items-center justify-between text-sm">
              <div className="text-white/80">
                From <span className="text-sun font-semibold">₹{p.priceFrom}</span>
              </div>
              <div className="text-white/60">{p.distanceKm} km</div>
            </div>

            <button className="mt-4 w-full rounded-xl bg-gold px-3 py-2 text-sm font-semibold text-ink hover:opacity-95">
              Book now
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
