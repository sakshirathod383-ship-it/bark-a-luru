import HowItWorks from "@/components/HowItWorks";
import FeaturedProviders from "@/components/FeaturedProviders";

export default function HomePage() {
  const services = [
    { name: "Boarding", desc: "Overnight care in a safe home" },
    { name: "Daycare", desc: "Daytime care while you’re away" },
    { name: "Dog Walking", desc: "Daily walks with trusted walkers" },
    { name: "Grooming", desc: "Home or salon grooming" },
    { name: "Training", desc: "Positive behaviour training" },
    { name: "Pet Taxi", desc: "Safe pick-up & drop" },
  ];

  return (
    <div className="flex flex-col gap-16">
      {/* HERO SECTION */}
      <section className="rounded-3xl bg-[rgba(0,29,61,0.45)] p-8 md:p-12 shadow-xl">
        <h1 className="text-4xl md:text-5xl font-bold leading-tight max-w-3xl">
          A safe space for your dog,
          <span className="text-sun"> even when you’re not around</span>
        </h1>

        <p className="mt-4 max-w-2xl text-white/75 text-lg">
          Find verified boarding, daycare, walkers, groomers and trainers —
          book with confidence anywhere in India.
        </p>

        {/* SEARCH BAR */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 bg-[rgba(0,8,20,0.65)] p-4 rounded-2xl shadow-lg">
          <select className="h-12 rounded-xl bg-[rgba(0,29,61,0.9)] px-4 text-white outline-none focus:ring-2 focus:ring-sun">
            <option>Select service</option>
            <option>Boarding</option>
            <option>Daycare</option>
            <option>Dog Walking</option>
            <option>Grooming</option>
            <option>Training</option>
            <option>Pet Taxi</option>
          </select>

          <input
            placeholder="Enter your city"
            className="h-12 rounded-xl bg-[rgba(0,29,61,0.9)] px-4 text-white outline-none placeholder:text-white/50 focus:ring-2 focus:ring-sun"
          />

          <button className="h-12 rounded-xl bg-gold text-ink font-semibold hover:opacity-90">
            Find Care Now
          </button>
        </div>

        <p className="mt-3 text-sm text-white/60">
          Trusted sitters • Transparent pricing • Clear cancellation policies
        </p>
      </section>

      {/* SERVICE CATEGORIES */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">
          Services for every dog
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div
              key={s.name}
              className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-6 hover:bg-[rgba(0,29,61,0.5)] transition shadow-lg"
            >
              <h3 className="text-lg font-semibold text-sun">
                {s.name}
              </h3>
              <p className="mt-2 text-sm text-white/75">
                {s.desc}
              </p>
              <button className="mt-4 text-sm font-medium text-gold">
                Explore →
              </button>
            </div>
          ))}
        </div>
      </section>

      <HowItWorks />
      <FeaturedProviders />
    </div>
  );
}