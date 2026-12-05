const HERO = "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=2000&q=80";

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden">
      <img src={HERO} alt="London skyline at dusk" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/50 to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,var(--background)_95%)]" />
      <div className="absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-6 pt-20 text-center">
        <span className="inline-block rounded-full border border-gold/40 bg-background/40 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.3em] text-gold backdrop-blur-md">
          On-Location Photography • United Kingdom
        </span>
        <h1 className="mt-8 text-5xl font-medium leading-[1.05] sm:text-7xl lg:text-8xl">
          Capturing Timeless Stories, <em className="text-gold">Wherever You Are.</em>
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          No fixed studio — I come to you. Homes, wild coastlines, grand venues and commercial spaces across the UK,
          photographed in natural light with an editorial eye.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a href="#booking" className="rounded-full bg-gold px-8 py-4 text-sm font-medium text-gold-foreground transition hover:brightness-110">
            Book a Session
          </a>
          <a href="#portfolio" className="rounded-full border border-foreground/30 px-8 py-4 text-sm font-medium backdrop-blur-md transition hover:border-gold hover:text-gold">
            Explore Portfolio
          </a>
        </div>
      </div>
    </section>
  );
}
