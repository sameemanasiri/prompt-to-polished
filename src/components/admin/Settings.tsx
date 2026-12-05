import { useState, type FormEvent } from "react";
import { actions, normaliseUkNumber, useStore, type Package } from "@/lib/portfolio-store";
import { Card, input, PageHeader } from "./ui";

export function Settings() {
  const s = useStore();
  const [wa, setWa] = useState(s.whatsapp);
  const [waMsg, setWaMsg] = useState("");
  const [hero, setHero] = useState(s.hero);
  const [name, setName] = useState(s.photographer);
  const [heroMsg, setHeroMsg] = useState("");

  const saveWa = (e: FormEvent) => {
    e.preventDefault();
    const n = normaliseUkNumber(wa);
    if (!n) return setWaMsg("Enter a valid UK number, e.g. 07700 900077");
    actions.setWhatsapp(n);
    setWa(n);
    setWaMsg(`Saved — all WhatsApp links now go to +${n}`);
  };
  const saveHero = (e: FormEvent) => {
    e.preventDefault();
    actions.setHero({ headline: hero.headline.trim(), accent: hero.accent.trim(), subtext: hero.subtext.trim() });
    if (name.trim()) actions.setPhotographer(name.trim());
    setHeroMsg("Saved — live on your website.");
  };

  return (
    <div>
      <PageHeader title="Settings & Packages" subtitle="Update what visitors see on your website." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form onSubmit={saveWa} className="space-y-3">
            <h2 className="font-sans font-semibold">WhatsApp Business number</h2>
            <p className="text-sm text-muted-foreground">Booking requests and the chat button go to this number.</p>
            <input aria-label="WhatsApp number" className={input} value={wa} onChange={(e) => { setWa(e.target.value); setWaMsg(""); }} />
            {waMsg && <p className="text-sm text-gold">{waMsg}</p>}
            <button className="rounded-full bg-gold px-5 py-2 text-sm font-medium text-gold-foreground hover:brightness-110">Save number</button>
          </form>
        </Card>
        <Card>
          <form onSubmit={saveHero} className="space-y-3">
            <h2 className="font-sans font-semibold">Homepage text</h2>
            <input aria-label="Your name" className={input} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <input aria-label="Headline" className={input} value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} />
              <input aria-label="Headline (gold part)" className={input} value={hero.accent} onChange={(e) => setHero({ ...hero, accent: e.target.value })} />
            </div>
            <textarea aria-label="Intro text" rows={3} className={input} value={hero.subtext} onChange={(e) => setHero({ ...hero, subtext: e.target.value })} />
            {heroMsg && <p className="text-sm text-gold">{heroMsg}</p>}
            <button className="rounded-full bg-gold px-5 py-2 text-sm font-medium text-gold-foreground hover:brightness-110">Save text</button>
          </form>
        </Card>
      </div>
      <h2 className="mb-4 mt-8 font-sans text-lg font-semibold">Packages</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {s.packages.map((p) => <PackageEditor key={p.id} pkg={p} />)}
      </div>
    </div>
  );
}

function PackageEditor({ pkg }: { pkg: Package }) {
  const [name, setName] = useState(pkg.name);
  const [price, setPrice] = useState(String(pkg.price));
  const [features, setFeatures] = useState(pkg.features.join("\n"));
  const [msg, setMsg] = useState("");
  const save = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(price);
    if (!name.trim() || !Number.isFinite(n) || n < 0) return setMsg("Enter a name and a valid price.");
    actions.updatePackage(pkg.id, { name: name.trim(), price: Math.round(n), features: features.split("\n").map((f) => f.trim()).filter(Boolean) });
    setMsg("Saved");
  };
  return (
    <Card>
      <form onSubmit={save} className="space-y-3">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{pkg.category}{pkg.popular ? " · Most Popular" : ""}</p>
        <input aria-label={`${pkg.id} package name`} className={input} value={name} onChange={(e) => { setName(e.target.value); setMsg(""); }} />
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
          <input aria-label={`${pkg.id} package price`} type="number" min={0} className={`${input} pl-7`} value={price} onChange={(e) => { setPrice(e.target.value); setMsg(""); }} />
        </div>
        <textarea aria-label={`${pkg.id} package features`} rows={4} className={input} value={features} onChange={(e) => { setFeatures(e.target.value); setMsg(""); }} />
        <div className="flex items-center gap-3">
          <button className="rounded-full border border-border px-5 py-2 text-sm hover:border-gold hover:text-gold">Save package</button>
          {msg && <span className="text-sm text-gold">{msg}</span>}
        </div>
      </form>
    </Card>
  );
}
