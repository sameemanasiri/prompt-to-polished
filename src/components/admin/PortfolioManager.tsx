import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { actions, CATEGORIES, useStore, type Category } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Card, input, PageHeader } from "./ui";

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

export function PortfolioManager() {
  const { photos } = useStore();
  const [src, setSrc] = useState("");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Portraits");
  const [location, setLocation] = useState("");
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState<"All" | Category>("All");
  const fileRef = useRef<HTMLInputElement>(null);

  const takeFile = async (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return setMsg("Please choose an image file.");
    setSrc(await resize(file));
    setUrl("");
    setMsg("");
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); void takeFile(e.dataTransfer.files[0]); };
  const add = (e: FormEvent) => {
    e.preventDefault();
    const image = src || url.trim();
    if (!image) return setMsg("Add an image first.");
    if (!title.trim() || !location.trim()) return setMsg("Title and location are required.");
    actions.addPhoto({ src: image, title: title.trim(), category, location: location.trim(), notes: "" });
    setSrc(""); setUrl(""); setTitle(""); setLocation("");
    setMsg("Published — it's now live on your website.");
  };
  const preview = src || url.trim();
  const shown = photos.filter((p) => filter === "All" || p.category === filter);

  return (
    <div>
      <PageHeader title="Portfolio Manager" subtitle="Changes here appear on your live website straight away." />
      <Card>
        <form onSubmit={add} className="grid gap-5 lg:grid-cols-[2fr_3fr]">
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={cn("grid min-h-52 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed p-4 text-center transition-colors", drag ? "border-gold bg-gold/5" : "border-border hover:border-gold/60")}
          >
            {preview ? <img src={preview} alt="Preview" className="max-h-56 rounded-lg object-contain" /> : (
              <div className="text-sm text-muted-foreground"><ImagePlus className="mx-auto mb-2 h-8 w-8 text-gold" />Drag & drop an image<br />or click to browse</div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void takeFile(e.target.files?.[0])} />
          </div>
          <div className="space-y-3">
            <input aria-label="Image URL" className={input} placeholder="…or paste an image URL" value={url} onChange={(e) => { setUrl(e.target.value); setSrc(""); }} />
            <input aria-label="Photo Title" className={input} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <select aria-label="Category" className={input} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input aria-label="Location" className={input} placeholder="UK location, e.g. Mayfair, London" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            {msg && <p className="text-sm text-gold">{msg}</p>}
            <button className="w-full rounded-full bg-gold py-2.5 text-sm font-medium text-gold-foreground hover:brightness-110">Publish to Portfolio</button>
          </div>
        </form>
      </Card>
      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold">Live gallery <span className="text-muted-foreground">({photos.length})</span></h2>
        <div className="flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={cn("rounded-full px-3 py-1 text-xs", filter === c ? "bg-gold text-gold-foreground" : "text-muted-foreground hover:text-foreground")}>{c}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((p) => (
          <div key={p.id} className="group overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative">
              <img src={p.src} alt={p.title} loading="lazy" className="aspect-square w-full object-cover" />
              {p.featured && <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-gold-foreground">Featured</span>}
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-medium">{p.title}</p>
              <p className="truncate text-xs text-muted-foreground">{p.category} · {p.location}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => actions.toggleFeatured(p.id)} className={cn("flex flex-1 items-center justify-center gap-1 rounded-full border py-1.5 text-xs", p.featured ? "border-gold/50 text-gold" : "border-border hover:border-gold")}>
                  <Star className={cn("h-3 w-3", p.featured && "fill-current")} />{p.featured ? "Featured" : "Feature"}
                </button>
                <button aria-label={`Delete ${p.title}`} onClick={() => { if (confirm(`Delete "${p.title}"?`)) actions.deletePhoto(p.id); }} className="rounded-full border border-border px-3 py-1.5 text-destructive hover:border-destructive"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
