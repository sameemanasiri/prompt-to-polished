import { Eyebrow, Reveal } from "./Reveal";

const STATS = [["200+", "Shoots Completed"], ["48h", "Preview Delivery"], ["UK", "Nationwide Travel"]] as const;

export function About() {
  return (
    <section id="about" className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-28 lg:grid-cols-[5fr_7fr]">
      <Reveal className="relative">
        <div className="absolute -inset-4 -z-10 rounded-sm border border-gold/20" />
        <img
          src="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=80"
          alt="Photographer holding a camera in moody light"
          loading="lazy"
          className="aspect-[4/5] w-full rounded-sm object-cover grayscale-[30%]"
        />
      </Reveal>
      <Reveal delay={150}>
        <Eyebrow>The Approach</Eyebrow>
        <h2 className="text-4xl leading-tight sm:text-5xl">Why I leave the studio behind.</h2>
        <div className="mt-8 space-y-5 leading-relaxed text-muted-foreground">
          <p>I'm Alex — a freelance photographer working across the United Kingdom. I don't own a studio, and that's deliberate. The best images happen where life already does: your home, your venue, a misty Highland ridge or a rain-slicked London street.</p>
          <p>Natural light is kinder and more cinematic than any softbox. Familiar surroundings let people relax, and the place itself becomes part of the story — authentic, unhurried and unmistakably yours.</p>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
          {STATS.map(([n, l]) => (
            <div key={l}>
              <p className="font-serif text-4xl text-gold sm:text-5xl">{n}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.15em] text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
