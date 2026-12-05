import { useState, type FormEvent } from "react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { actions, buildWhatsappUrl, useStore } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Eyebrow, Reveal } from "./Reveal";

type Form = { name: string; contact: string; pkg: string; date: string; location: string; notes: string };
const field = "w-full border-0 border-b border-input bg-transparent px-1 py-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground/60 focus:border-gold";

export function Booking({ pkg, setPkg }: { pkg: string; setPkg: (v: string) => void }) {
  const { whatsapp, packages } = useStore();
  const [f, setF] = useState({ name: "", contact: "", date: "", location: "", notes: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [preview, setPreview] = useState<Form | null>(null);
  const [sent, setSent] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<keyof Form, string>> = {};
    if (f.name.trim().length < 2) er.name = "Please enter your full name";
    if (f.contact.trim().length < 5) er.contact = "Please enter an email or phone number";
    if (!pkg) er.pkg = "Please choose a package";
    if (!f.date) er.date = "Please choose a date";
    else if (f.date < today) er.date = "Date must be in the future";
    if (f.location.trim().length < 2) er.location = "Please enter a UK city or postcode";
    setErrors(er);
    if (Object.keys(er).length === 0) setPreview({ ...f, pkg, name: f.name.trim(), contact: f.contact.trim(), location: f.location.trim(), notes: f.notes.trim() });
  };

  const send = () => {
    if (!preview) return;
    const p = packages.find((x) => x.name === preview.pkg);
    actions.addBooking({ ...preview, price: p?.price ?? 0, category: p?.category ?? "Custom", status: "Pending" });
    const date = new Date(preview.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    window.open(buildWhatsappUrl(whatsapp, { ...preview, date }), "_blank", "noopener,noreferrer");
    setPreview(null);
    setF({ name: "", contact: "", date: "", location: "", notes: "" });
    setPkg("");
    setSent(true);
  };

  return (
    <section id="booking" className="relative overflow-hidden border-t border-border py-28">
      <div className="absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-none bg-gold/5 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-6">
        <Reveal className="mb-12 text-center">
          <Eyebrow>Book a Shoot</Eyebrow>
          <h2 className="text-3xl uppercase tracking-[0.12em] sm:text-5xl">Let's create something timeless.</h2>
          <p className="mt-4 text-muted-foreground">Send your details straight to my WhatsApp Business — I usually reply within a few hours.</p>
        </Reveal>
        <Reveal>
          <div className="border border-border bg-stone p-6 sm:p-10">
            {preview ? (
              <div>
                <h3 className="text-3xl">Confirm your request</h3>
                <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                  {([["Name", preview.name], ["Contact", preview.contact], ["Package", preview.pkg], ["Preferred date", new Date(preview.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })], ["Location", preview.location], ["Notes", preview.notes || "—"]] as const).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 py-3">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button onClick={() => setPreview(null)} className="flex items-center justify-center gap-2 rounded-none border border-border px-6 py-3 text-sm hover:border-gold"><ArrowLeft className="h-4 w-4" />Edit details</button>
                  <button onClick={send} className="flex flex-1 items-center justify-center gap-2 rounded-none bg-gold px-6 py-3 text-sm font-medium text-gold-foreground hover:brightness-110"><MessageCircle className="h-4 w-4" />Send via WhatsApp</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
                {sent && <p className="rounded-sm border border-gold/40 bg-gold/5 p-4 text-sm text-gold sm:col-span-2">Thank you — your request has been received. Finish sending it in WhatsApp and I'll be in touch shortly.</p>}
                <Field label="Client Name" error={errors.name}>
                  <input id="name" className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Charlotte Hayes" />
                </Field>
                <Field label="Email / Phone" error={errors.contact}>
                  <input id="contact" className={field} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} placeholder="07700 900123" />
                </Field>
                <Field label="Shoot Package" error={errors.pkg}>
                  <select id="pkg" className={field} value={pkg} onChange={(e) => setPkg(e.target.value)}>
                    <option value="">Choose a package…</option>
                    {packages.map((p) => <option key={p.id} value={p.name}>{p.name} — £{p.price}</option>)}
                    <option value="Custom Enquiry">Custom Enquiry</option>
                  </select>
                </Field>
                <Field label="Preferred Date" error={errors.date}>
                  <input id="date" type="date" min={today} className={cn(field, "[color-scheme:light]")} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
                </Field>
                <Field label="UK City / Postcode" error={errors.location} className="sm:col-span-2">
                  <input id="location" className={field} value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="London, SW1A" />
                </Field>
                <Field label="Additional Notes" className="sm:col-span-2">
                  <textarea id="notes" rows={4} className={field} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Your vision, preferred time of day, number of people…" />
                </Field>
                <button type="submit" className="rounded-none bg-gold px-6 py-4 text-xs uppercase tracking-[0.2em] font-medium text-gold-foreground hover:brightness-110 sm:col-span-2">Review Booking</button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ label, error, className, children }: { label: string; error?: string | undefined; className?: string; children: React.ReactElement<{ id: string }> }) {
  return (
    <div className={className}>
      <label htmlFor={children.props.id} className="mb-2 block text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
