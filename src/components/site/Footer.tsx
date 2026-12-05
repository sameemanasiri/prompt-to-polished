import { Link } from "@tanstack/react-router";
import { Lock, MessageCircle } from "lucide-react";
import { useStore } from "@/lib/portfolio-store";

export function Footer() {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 text-sm text-muted-foreground sm:flex-row">
        <p><span className="font-display text-lg tracking-[0.2em] text-gold">AURELIAN</span> · On-location photography across the UK</p>
        <div className="flex items-center gap-6">
          <p>© {new Date().getFullYear()}</p>
          <Link to="/admin" className="flex items-center gap-1.5 hover:text-gold"><Lock className="h-3.5 w-3.5" />Photographer Login</Link>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  const { whatsapp } = useStore();
  return (
    <a
      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hello! I have a question about a photoshoot.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full bg-espresso px-5 py-3.5 text-xs uppercase tracking-[0.2em] text-background shadow-lg transition hover:scale-105"
    >
      <MessageCircle className="h-4 w-4 text-gold" />WhatsApp
    </a>
  );
}
