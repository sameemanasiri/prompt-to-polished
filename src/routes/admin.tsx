import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CalendarCheck, Images, LayoutDashboard, Lock, LogOut, Search, Settings as SettingsIcon, type LucideIcon } from "lucide-react";
import { useStore } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Overview } from "@/components/admin/Overview";
import { Bookings } from "@/components/admin/Bookings";
import { PortfolioManager } from "@/components/admin/PortfolioManager";
import { Settings } from "@/components/admin/Settings";

const TABS = ["dashboard", "bookings", "portfolio", "settings"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => {
    const t = s["tab"];
    return TABS.includes(t as Tab) && t !== "dashboard" ? { tab: t as Tab } : {};
  },
  head: () => ({ meta: [{ title: "Admin Dashboard — Aurelian" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const DEMO_PIN = "1234";

function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => setAuthed(sessionStorage.getItem("lp_admin") === "1"), []);
  if (authed === null) return <main className="min-h-screen bg-background" />;
  if (!authed) return <PinGate onOk={() => { sessionStorage.setItem("lp_admin", "1"); setAuthed(true); }} />;
  return <Dashboard onLogout={() => { sessionStorage.removeItem("lp_admin"); setAuthed(false); }} />;
}

function PinGate({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pin === DEMO_PIN) onOk();
    else setErr(true);
  };
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold/10"><Lock className="h-5 w-5 text-gold" /></span>
        <h1 className="mt-4 text-3xl">Photographer Login</h1>
        <p className="mt-2 text-sm text-muted-foreground">Enter your PIN (demo: 1234)</p>
        <label htmlFor="pin" className="sr-only">PIN</label>
        <input id="pin" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setErr(false); }} className="mt-6 w-full rounded-lg border border-border bg-background px-4 py-3 text-center text-xl tracking-[0.5em] outline-hidden focus:border-gold" />
        {err && <p className="mt-2 text-xs text-destructive">Incorrect PIN</p>}
        <button className="mt-6 w-full rounded-full bg-gold py-3 text-sm font-medium text-gold-foreground hover:brightness-110">Unlock</button>
        <Link to="/" className="mt-4 inline-block text-xs text-muted-foreground hover:text-foreground">← Back to website</Link>
      </form>
    </main>
  );
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const { tab = "dashboard" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { bookings, photographer } = useStore();
  const [query, setQuery] = useState("");
  const go = (t: Tab) => void navigate({ search: t === "dashboard" ? {} : { tab: t } });
  const pending = bookings.filter((b) => b.status === "Pending").length;

  const nav: { id: Tab; label: string; icon: LucideIcon; badge?: number }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "bookings", label: "Bookings", icon: CalendarCheck, badge: pending },
    { id: "portfolio", label: "Portfolio Manager", icon: Images },
    { id: "settings", label: "Settings & Packages", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[oklch(0.12_0.004_286)] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 p-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/60 font-serif text-lg italic text-gold">A</span>
          <div className="min-w-0">
            <p className="truncate font-serif text-lg leading-tight">Aurelian</p>
            <p className="truncate text-xs text-muted-foreground">{photographer} · Photographer</p>
          </div>
        </div>
        <div className="px-5 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              aria-label="Search"
              placeholder="Search clients…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); if (tab !== "bookings") go("bookings"); }}
              className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm outline-hidden focus:border-gold"
            />
          </div>
        </div>
        <p className="hidden px-5 pb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground lg:block">Main Menu</p>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors",
                tab === n.id ? "bg-gold font-medium text-gold-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground",
              )}
            >
              <n.icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{n.label}</span>
              {!!n.badge && <span className={cn("ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold", tab === n.id ? "bg-background/20" : "bg-gold/15 text-gold")}>{n.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="hidden space-y-1 border-t border-border p-3 lg:block">
          <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground"><LogOut className="h-4 w-4" />Log out</button>
          <Link to="/" className="flex items-center gap-3 rounded-full border border-border px-4 py-2.5 text-sm hover:border-gold hover:text-gold"><ArrowLeft className="h-4 w-4" />Back to Live Website</Link>
        </div>
      </aside>
      <main className="min-w-0 p-5 sm:p-8">
        {tab === "dashboard" && <Overview onViewAll={() => go("bookings")} />}
        {tab === "bookings" && <Bookings query={query} setQuery={setQuery} />}
        {tab === "portfolio" && <PortfolioManager />}
        {tab === "settings" && <Settings />}
        <Link to="/" className="mt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-gold lg:hidden"><ArrowLeft className="h-4 w-4" />Back to Live Website</Link>
      </main>
    </div>
  );
}
