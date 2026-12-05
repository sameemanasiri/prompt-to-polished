import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  ["Portfolio", "#portfolio"],
  ["Packages", "#packages"],
  ["About", "#about"],
  ["Book a Shoot", "#booking"],
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500",
        scrolled || open ? "border-border bg-background/70 backdrop-blur-md" : "border-transparent",
      )}
    >
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 font-serif text-lg italic text-gold">A</span>
          <span className="hidden font-serif text-xl tracking-wide sm:block">Aurelian</span>
        </a>
        <ul className="hidden items-center gap-10 md:flex">
          {LINKS.map(([l, h]) => (
            <li key={h}>
              <a href={h} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <Link to="/admin" aria-label="Admin" className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs text-muted-foreground transition hover:border-gold hover:text-gold sm:flex">
            <Lock className="h-3.5 w-3.5" />Admin
          </Link>
          <a href="#booking" className="rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground transition hover:brightness-110">
            Book Now
          </a>
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="space-y-1 border-t border-border px-6 py-4 md:hidden">
          {LINKS.map(([l, h]) => (
            <li key={h}>
              <a href={h} onClick={() => setOpen(false)} className="block py-2 font-serif text-2xl">{l}</a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
