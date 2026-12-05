import { useState, type FormEvent } from "react";
import { MessageCircle, Plus, Search, Trash2, X } from "lucide-react";
import { actions, followUpUrl, formatDate, gbp, STATUSES, useStore, type Status } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Card, input, PageHeader } from "./ui";

const FILTERS = ["All Bookings", ...STATUSES] as const;

export function Bookings({ query, setQuery }: { query: string; setQuery: (q: string) => void }) {
  const { bookings, whatsapp } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All Bookings");
  const [adding, setAdding] = useState(false);
  const q = query.trim().toLowerCase();
  const rows = bookings
    .filter((b) => filter === "All Bookings" || b.status === filter)
    .filter((b) => !q || b.name.toLowerCase().includes(q) || b.location.toLowerCase().includes(q))
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div>
      <PageHeader
        title="Bookings"
        subtitle="Every website and WhatsApp enquiry, in one place."
        right={<button onClick={() => setAdding(true)} className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-sm font-medium text-gold-foreground hover:brightness-110"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Add Manual Booking</span></button>}
      />
      <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-wrap gap-1 rounded-full border border-border bg-card p-1 md:w-fit">
          {FILTERS.map((f) => {
            const count = f === "All Bookings" ? bookings.length : bookings.filter((b) => b.status === f).length;
            return (
              <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-4 py-1.5 text-sm transition-colors", filter === f ? "bg-gold text-gold-foreground" : "text-muted-foreground hover:text-foreground")}>
                {f} <span className="opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input aria-label="Search bookings" className={cn(input, "rounded-full pl-9")} placeholder="Search name or postcode" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
              {["Client", "Package", "Shoot Date", "Location", "Notes", "Status", ""].map((h) => <th key={h} className="px-5 py-3 font-normal">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-accent/40">
                  <td className="px-5 py-3"><p className="font-medium">{b.name}</p><p className="text-xs text-muted-foreground">{b.contact}</p></td>
                  <td className="px-5 py-3"><p>{b.pkg}</p><p className="text-xs text-gold">{b.price ? gbp(b.price) : "Quote"}</p></td>
                  <td className="px-5 py-3 text-muted-foreground">{formatDate(b.date)}</td>
                  <td className="px-5 py-3 text-muted-foreground">{b.location}</td>
                  <td className="max-w-48 truncate px-5 py-3 text-muted-foreground" title={b.notes}>{b.notes || "—"}</td>
                  <td className="px-5 py-3">
                    <select aria-label={`Status for ${b.name}`} value={b.status} onChange={(e) => actions.setStatus(b.id, e.target.value as Status)} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs outline-hidden focus:border-gold">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <a href={followUpUrl(b, whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-3 py-1.5 text-xs hover:border-gold hover:text-gold"><MessageCircle className="h-3.5 w-3.5" />Follow Up</a>
                      <button aria-label={`Delete booking for ${b.name}`} onClick={() => { if (confirm(`Delete booking for ${b.name}?`)) actions.deleteBooking(b.id); }} className="rounded-full border border-border p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">No bookings match.</p>}
        </div>
      </Card>
      {adding && <AddBooking onClose={() => setAdding(false)} />}
    </div>
  );
}

function AddBooking({ onClose }: { onClose: () => void }) {
  const { packages } = useStore();
  const [f, setF] = useState({ name: "", contact: "", pkg: packages[0]?.name ?? "", date: "", location: "", notes: "", status: "Confirmed" as Status });
  const [err, setErr] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.date || !f.location.trim()) return setErr("Name, date and location are required.");
    const p = packages.find((x) => x.name === f.pkg);
    actions.addBooking({ ...f, name: f.name.trim(), location: f.location.trim(), price: p?.price ?? 0, category: p?.category ?? "Custom" });
    onClose();
  };
  return (
    <div role="dialog" aria-label="Add Manual Booking" className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-3 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between"><h2 className="font-sans text-lg font-semibold">Add Manual Booking</h2><button type="button" aria-label="Close" onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input aria-label="Client name" className={input} placeholder="Client name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input aria-label="Email or phone" className={input} placeholder="Email / phone" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
          <select aria-label="Package" className={input} value={f.pkg} onChange={(e) => setF({ ...f, pkg: e.target.value })}>
            {packages.map((p) => <option key={p.id} value={p.name}>{p.name} — {gbp(p.price)}</option>)}
            <option value="Custom Enquiry">Custom Enquiry</option>
          </select>
          <input aria-label="Shoot date" type="date" className={cn(input, "[color-scheme:dark]")} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
          <input aria-label="UK location" className={input} placeholder="City, postcode" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
          <select aria-label="Booking status" className={input} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Status })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <textarea aria-label="Notes" rows={3} className={input} placeholder="Notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        {err && <p className="text-xs text-destructive">{err}</p>}
        <button className="w-full rounded-full bg-gold py-2.5 text-sm font-medium text-gold-foreground hover:brightness-110">Save Booking</button>
      </form>
    </div>
  );
}
