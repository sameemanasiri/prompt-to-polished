import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, ImagePlus, Lock, LogOut, Trash2 } from "lucide-react";
import { actions, CATEGORIES, normaliseUkNumber, useStore, type Category } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Photographer Admin — Aurelian" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const DEMO_PIN = "1234";
const field = "w-full rounded-sm border border-input bg-background px-4 py-3 text-sm outline-hidden focus:border-gold";

function Admin() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => setAuthed(sessionStorage.getItem("lp_admin") === "1"), []);
  return (
    <main className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to site</Link>
          {authed && (
            <button onClick={() => { sessionStorage.removeItem("lp_admin"); setAuthed(false); }} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><LogOut className="h-4 w-4" />Log out</button>
          )}
        </div>
      </header>
      {authed ? <Dashboard /> : <PinGate onOk={() => { sessionStorage.setItem("lp_admin", "1"); setAuthed(true); }} />}
    </main>
  );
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
    <form onSubmit={submit} className="mx-auto mt-24 max-w-sm rounded-sm border border-border bg-card p-8 text-center">
      <Lock className="mx-auto h-8 w-8 text-gold" />
      <h1 className="mt-4 text-3xl">Photographer Login</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter your PIN (demo: 1234)</p>
      <label htmlFor="pin" className="sr-only">PIN</label>
      <input id="pin" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setErr(false); }} className={cn(field, "mt-6 text-center text-xl tracking-[0.5em]")} />
      {err && <p className="mt-2 text-xs text-destructive">Incorrect PIN</p>}
      <button className="mt-6 w-full rounded-full bg-gold py-3 text-sm font-medium text-gold-foreground hover:brightness-110">Unlock</button>
    </form>
  );
}

function resize(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function Dashboard() {
  const { photos, whatsapp } = useStore();
  const [src, setSrc] = useState("");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Portraits");
  const [location, setLocation] = useState("");
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState("");
  const [wa, setWa] = useState(whatsapp);
  const [waMsg, setWaMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setWa(whatsapp), [whatsapp]);

  const takeFile = async (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return setMsg("Please choose an image file.");
    setSrc(await resize(file));
    setUrl("");
    setMsg("");
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    void takeFile(e.dataTransfer.files[0]);
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    const image = src || url.trim();
    if (!image) return setMsg("Add an image first.");
    if (!title.trim() || !location.trim()) return setMsg("Title and location are required.");
    actions.addPhoto({ src: image, title: title.trim(), category, location: location.trim(), notes: "" });
    setSrc(""); setUrl(""); setTitle(""); setLocation("");
    setMsg("Published — it's now live in your portfolio.");
  };
  const saveWa = (e: FormEvent) => {
    e.preventDefault();
    const n = normaliseUkNumber(wa);
    if (!n) return setWaMsg("Enter a valid UK number, e.g. 07700 900077");
    actions.setWhatsapp(n);
    setWaMsg(`Saved: +${n}`);
  };

  const preview = src || url.trim();
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <h1 className="text-4xl">Dashboard</h1>
      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <form onSubmit={add} className="space-y-4 rounded-sm border border-border bg-card p-6">
          <h2 className="text-2xl">Upload a photo</h2>
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={cn("grid min-h-48 cursor-pointer place-items-center overflow-hidden rounded-sm border border-dashed p-4 text-center transition-colors", drag ? "border-gold bg-gold/5" : "border-border hover:border-gold/60")}
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-64 object-contain" />
            ) : (
              <div className="text-sm text-muted-foreground"><ImagePlus className="mx-auto mb-2 h-8 w-8 text-gold" />Drag & drop an image, or click to browse</div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void takeFile(e.target.files?.[0])} />
          </div>
          <input aria-label="Image URL" className={field} placeholder="…or paste an image URL" value={url} onChange={(e) => { setUrl(e.target.value); setSrc(""); }} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input aria-label="Photo Title" className={field} placeholder="Photo title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <select aria-label="Category" className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <input aria-label="Location" className={field} placeholder="Location, e.g. Mayfair, London" value={location} onChange={(e) => setLocation(e.target.value)} />
          {msg && <p className="text-sm text-gold">{msg}</p>}
          <button className="w-full rounded-full bg-gold py-3 text-sm font-medium text-gold-foreground hover:brightness-110">Publish to Portfolio</button>
        </form>
        <form onSubmit={saveWa} className="h-fit space-y-4 rounded-sm border border-border bg-card p-6">
          <h2 className="text-2xl">WhatsApp Business number</h2>
          <p className="text-sm text-muted-foreground">Bookings and the chat button go to this number.</p>
          <input aria-label="WhatsApp number" className={field} value={wa} onChange={(e) => { setWa(e.target.value); setWaMsg(""); }} />
          {waMsg && <p className="text-sm text-gold">{waMsg}</p>}
          <button className="w-full rounded-full border border-border py-3 text-sm hover:border-gold hover:text-gold">Save number</button>
        </form>
      </div>
      <section>
        <h2 className="mb-6 text-2xl">Manage gallery <span className="text-base text-muted-foreground">({photos.length})</span></h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {photos.map((p) => (
            <div key={p.id} className={cn("overflow-hidden rounded-sm border border-border bg-card", p.hidden && "opacity-50")}>
              <img src={p.src} alt={p.title} loading="lazy" className="aspect-square w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-sm">{p.title}</p>
                <p className="truncate text-xs text-muted-foreground">{p.category} · {p.location}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => actions.toggleHidden(p.id)} className="flex flex-1 items-center justify-center gap-1 rounded-full border border-border py-1.5 text-xs hover:border-gold">
                    {p.hidden ? <><Eye className="h-3 w-3" />Show</> : <><EyeOff className="h-3 w-3" />Hide</>}
                  </button>
                  <button aria-label={`Delete ${p.title}`} onClick={() => { if (confirm(`Delete "${p.title}"?`)) actions.deletePhoto(p.id); }} className="rounded-full border border-border px-3 py-1.5 text-destructive hover:border-destructive"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
