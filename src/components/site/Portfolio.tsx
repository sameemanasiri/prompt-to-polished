import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { CATEGORIES, useStore, type Photo } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Eyebrow, Reveal } from "./Reveal";

const TABS = ["All", ...CATEGORIES] as const;

export function Portfolio() {
  const { photos } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [index, setIndex] = useState<number | null>(null);
  const visible = photos
    .filter((p) => tab === "All" || p.category === tab)
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

  return (
    <section id="portfolio" className="mx-auto max-w-7xl px-6 py-28">
      <Reveal className="mb-14 text-center">
        <Eyebrow>Selected Work</Eyebrow>
        <h2 className="text-3xl uppercase tracking-[0.12em] sm:text-5xl">The Portfolio</h2>
      </Reveal>
      <div className="mb-12 flex flex-wrap justify-center gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "relative px-5 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors",
              tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
            <span className={cn("absolute inset-x-5 -bottom-0.5 h-px bg-gold transition-transform duration-500", tab === t ? "scale-x-100" : "scale-x-0")} />
          </button>
        ))}
      </div>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visible.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setIndex(i)}
            className="group relative mb-5 block w-full overflow-hidden rounded-sm bg-card text-left break-inside-avoid"
          >
            <img src={p.src} alt={p.title} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-espresso/85 via-espresso/20 to-transparent p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <span className="mb-2 text-[10px] uppercase tracking-[0.3em] text-gold">{p.category}</span>
              <span className="text-lg uppercase tracking-[0.12em] text-background">{p.title}</span>
              <span className="mt-1 flex items-center gap-1.5 text-xs text-background/80"><MapPin className="h-3 w-3" />{p.location}</span>
            </div>
          </button>
        ))}
      </div>
      {visible.length === 0 && <p className="text-center text-muted-foreground">No photos in this category yet.</p>}
      {index !== null && visible[index] && (
        <Lightbox photos={visible} index={index} onChange={setIndex} onClose={() => setIndex(null)} />
      )}
    </section>
  );
}

function Lightbox({ photos, index, onChange, onClose }: { photos: Photo[]; index: number; onChange: (i: number) => void; onClose: () => void }) {
  const p = photos[index];
  const prev = () => onChange((index - 1 + photos.length) % photos.length);
  const next = () => onChange((index + 1) % photos.length);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  });
  if (!p) return null;
  return (
    <div role="dialog" aria-label={p.title} className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-md" onClick={onClose}>
      <button aria-label="Close" className="absolute right-6 top-6 z-10 text-muted-foreground hover:text-foreground" onClick={onClose}><X className="h-7 w-7" /></button>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pt-16 sm:px-20" onClick={(e) => e.stopPropagation()}>
        <button aria-label="Previous photo" onClick={prev} className="absolute left-2 rounded-full border border-border bg-card/70 p-3 hover:border-gold sm:left-6"><ChevronLeft className="h-5 w-5" /></button>
        <img src={p.src} alt={p.title} className="max-h-full max-w-full object-contain" />
        <button aria-label="Next photo" onClick={next} className="absolute right-2 rounded-full border border-border bg-card/70 p-3 hover:border-gold sm:right-6"><ChevronRight className="h-5 w-5" /></button>
      </div>
      <div className="px-6 py-6 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="text-[10px] uppercase tracking-[0.3em] text-gold">{p.category} · {index + 1} / {photos.length}</p>
        <h3 className="mt-2 text-3xl">{p.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{p.location}{p.notes ? ` — ${p.notes}` : ""}</p>
      </div>
    </div>
  );
}
