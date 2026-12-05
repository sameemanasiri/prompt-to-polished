import { useSyncExternalStore } from "react";

export const CATEGORIES = ["Portraits", "Events", "Commercial & Lifestyle"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Photo = {
  id: string;
  src: string;
  title: string;
  category: Category;
  location: string;
  notes: string;
  hidden?: boolean;
};

export const PACKAGES = [
  {
    id: "portrait",
    name: "Portrait & Lifestyle Session",
    price: 195,
    features: ["90 mins on-location", "25 high-res retouched photos", "Private online gallery", "1 UK location"],
  },
  {
    id: "event",
    name: "Signature Event Coverage",
    price: 450,
    popular: true,
    features: ["Up to 4 hours coverage", "100+ edited photos", "Priority 48-hour preview", "Travel included"],
  },
  {
    id: "brand",
    name: "Brand & Commercial Half-Day",
    price: 650,
    features: ["4 hour shoot", "Commercial licensing", "Creative direction", "Full digital delivery"],
  },
] as const;

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const DEFAULT_PHOTOS: Photo[] = [
  { id: "p1", src: u("1531746020798-e6953c6e8e04"), title: "Golden Hour Muse", category: "Portraits", location: "Hampstead Heath, London", notes: "85mm f/1.4 · natural backlight" },
  { id: "p2", src: u("1519741497674-611481863552"), title: "The Vows", category: "Events", location: "Cotswolds Manor, Gloucestershire", notes: "35mm · documentary style" },
  { id: "p3", src: u("1497366216548-37526070297c"), title: "Studio Without Walls", category: "Commercial & Lifestyle", location: "Shoreditch, London", notes: "24mm · architectural interior" },
  { id: "p4", src: u("1507003211169-0a1dd7228f2d"), title: "Quiet Confidence", category: "Portraits", location: "Northern Quarter, Manchester", notes: "50mm · window light" },
  { id: "p5", src: u("1492684223066-81342ee5ff30"), title: "Night Electric", category: "Events", location: "O2 Academy, Glasgow", notes: "35mm f/1.8 · high ISO grain" },
  { id: "p6", src: u("1441986300917-64674bd600d8"), title: "Boutique Atelier", category: "Commercial & Lifestyle", location: "Marylebone, London", notes: "35mm · brand storytelling" },
  { id: "p7", src: u("1524504388940-b1c1722653e1"), title: "Editorial Soft", category: "Portraits", location: "Brighton Seafront", notes: "85mm · overcast diffusion" },
  { id: "p8", src: u("1465495976277-4387d4b0b4c6"), title: "First Dance", category: "Events", location: "Edinburgh Old Town", notes: "50mm · ambient candlelight" },
  { id: "p9", src: u("1556761175-b413da4baf72"), title: "Founders at Work", category: "Commercial & Lifestyle", location: "Bristol Harbourside", notes: "35mm · candid lifestyle" },
  { id: "p10", src: u("1494790108377-be9c29b29330"), title: "Bright Spirit", category: "Portraits", location: "Bath, Somerset", notes: "85mm · open shade" },
  { id: "p11", src: u("1511795409834-ef04bbd61622"), title: "Celebration Table", category: "Events", location: "Mayfair, London", notes: "24-70mm · flash bounce" },
  { id: "p12", src: u("1517841905240-472988babdf9"), title: "Monochrome Gaze", category: "Portraits", location: "Leeds City Centre", notes: "50mm · street portrait" },
];

const DEFAULT_WHATSAPP = "447700900077";
const PHOTOS_KEY = "lp_photos_v1";
const WA_KEY = "lp_whatsapp_v1";

type State = { photos: Photo[]; whatsapp: string };
const serverState: State = { photos: DEFAULT_PHOTOS, whatsapp: DEFAULT_WHATSAPP };
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const p = localStorage.getItem(PHOTOS_KEY);
    const w = localStorage.getItem(WA_KEY);
    state = { photos: p ? (JSON.parse(p) as Photo[]) : DEFAULT_PHOTOS, whatsapp: w ?? DEFAULT_WHATSAPP };
  } catch {
    state = serverState;
  }
  return state;
}

function set(next: State) {
  state = next;
  try {
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(next.photos));
    localStorage.setItem(WA_KEY, next.whatsapp);
  } catch {
    /* storage full (large uploads) — keep in memory */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore() {
  return useSyncExternalStore(subscribe, load, () => serverState);
}

export const actions = {
  addPhoto(p: Omit<Photo, "id">) {
    const s = load();
    set({ ...s, photos: [{ ...p, id: `u${Date.now()}` }, ...s.photos] });
  },
  toggleHidden(id: string) {
    const s = load();
    set({ ...s, photos: s.photos.map((p) => (p.id === id ? { ...p, hidden: !p.hidden } : p)) });
  },
  deletePhoto(id: string) {
    const s = load();
    set({ ...s, photos: s.photos.filter((p) => p.id !== id) });
  },
  setWhatsapp(n: string) {
    set({ ...load(), whatsapp: n });
  },
};

export function normaliseUkNumber(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0")) d = "44" + d.slice(1);
  if (!d.startsWith("44") || d.length < 11 || d.length > 13) return null;
  return d;
}

export function buildWhatsappUrl(number: string, b: { name: string; pkg: string; date: string; location: string; notes: string }) {
  const text = [
    "Hello! I'd like to book a shoot.",
    "",
    `Name: ${b.name}`,
    `Package: ${b.pkg}`,
    `Preferred date: ${b.date}`,
    `Location: ${b.location}`,
    b.notes ? `Notes: ${b.notes}` : "",
  ].filter((l, i) => l !== "" || i === 1).join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
