import { Check } from "lucide-react";
import { gbp, useStore } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Eyebrow, Reveal } from "./Reveal";

export function Packages({ onSelect }: { onSelect: (name: string) => void }) {
  const { packages } = useStore();
  return (
    <section id="packages" className="border-y border-border bg-card/40 py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="mb-16 text-center">
          <Eyebrow>Investment</Eyebrow>
          <h2 className="text-4xl sm:text-6xl">Packages & Pricing</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Transparent UK pricing. Every session is shot on-location, wherever your story lives.</p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <div className={cn("relative flex h-full flex-col rounded-sm border bg-card p-8 transition-colors duration-500 hover:border-gold/60", p.popular ? "border-gold/60" : "border-border")}>
                {p.popular && (
                  <span className="absolute -top-3 left-8 rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-foreground">Most Popular</span>
                )}
                <h3 className="text-2xl">{p.name}</h3>
                <p className="mt-6 flex items-baseline gap-1"><span className="text-5xl font-light tracking-tight">{gbp(p.price)}</span></p>
                <ul className="mt-8 flex-1 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{f}</li>
                  ))}
                </ul>
                <button
                  onClick={() => onSelect(p.name)}
                  className={cn("mt-10 rounded-full px-6 py-3 text-sm font-medium transition", p.popular ? "bg-gold text-gold-foreground hover:brightness-110" : "border border-border hover:border-gold hover:text-gold")}
                >
                  Select Package
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
