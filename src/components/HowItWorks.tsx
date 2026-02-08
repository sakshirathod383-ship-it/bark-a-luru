export default function HowItWorks() {
  const steps = [
    { n: "1", title: "Tell us about your dog", desc: "Create a quick profile so care is personalized." },
    { n: "2", title: "Get trusted matches", desc: "See verified providers in your city with reviews." },
    { n: "3", title: "Compare & chat safely", desc: "In-app chat only — no numbers, emails, or links." },
    { n: "4", title: "Book with clear policies", desc: "Transparent pricing + cancellation rules you understand." },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <div className="text-xs text-white/60">Simple steps. Premium care.</div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div
            key={s.n}
            className="rounded-3xl bg-[rgba(0,29,61,0.35)] p-5 shadow-lg hover:bg-[rgba(0,29,61,0.5)] transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold text-ink font-black">
                {s.n}
              </div>
              <div className="text-sun font-semibold">{s.title}</div>
            </div>
            <p className="mt-3 text-sm text-white/75">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}