import { useSyncExternalStore } from "react";

export const CATEGORIES = ["Portraits", "Events", "Commercial"] as const;
export type Category = (typeof CATEGORIES)[number];
export const STATUSES = ["Pending", "Confirmed", "Completed"] as const;
export type Status = (typeof STATUSES)[number];

export type Photo = {
  id: string;
  src: string;
  title: string;
  category: Category;
  location: string;
  notes: string;
  featured?: boolean;
};

export type Package = {
  id: string;
  name: string;
  price: number;
  category: Category;
  features: string[];
  popular?: boolean;
};

export type Booking = {
  id: string;
  name: string;
  contact: string;
  pkg: string;
  price: number;
  category: Category | "Custom";
  date: string; // yyyy-mm-dd
  location: string;
  notes: string;
  status: Status;
  createdAt: number;
};

export type Hero = { headline: string; accent: string; subtext: string };

export type State = {
  photos: Photo[];
  whatsapp: string;
  packages: Package[];
  bookings: Booking[];
  hero: Hero;
  photographer: string;
};

const DEFAULT_PACKAGES: Package[] = [
  { id: "portrait", name: "Portrait Session", price: 195, category: "Portraits", features: ["90 mins on-location", "25 high-res retouched photos", "Private online gallery", "1 UK location"] },
  { id: "event", name: "Signature Event", price: 450, category: "Events", popular: true, features: ["Up to 4 hours coverage", "100+ edited photos", "Priority 48-hour preview", "Travel included"] },
  { id: "brand", name: "Commercial Half-Day", price: 650, category: "Commercial", features: ["4 hour shoot", "Commercial licensing", "Creative direction", "Full digital delivery"] },
];

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const DEFAULT_PHOTOS: Photo[] = [
  { id: "p1", src: u("1531746020798-e6953c6e8e04"), title: "Golden Hour Muse", category: "Portraits", location: "Hampstead Heath, London", notes: "85mm f/1.4 · natural backlight", featured: true },
  { id: "p2", src: u("1519741497674-611481863552"), title: "The Vows", category: "Events", location: "Cotswolds Manor, Gloucestershire", notes: "35mm · documentary style", featured: true },
  { id: "p3", src: u("1497366216548-37526070297c"), title: "Studio Without Walls", category: "Commercial", location: "Shoreditch, London", notes: "24mm · architectural interior" },
  { id: "p4", src: u("1507003211169-0a1dd7228f2d"), title: "Quiet Confidence", category: "Portraits", location: "Northern Quarter, Manchester", notes: "50mm · window light" },
  { id: "p5", src: u("1492684223066-81342ee5ff30"), title: "Night Electric", category: "Events", location: "O2 Academy, Glasgow", notes: "35mm f/1.8 · high ISO grain" },
  { id: "p6", src: u("1441986300917-64674bd600d8"), title: "Boutique Atelier", category: "Commercial", location: "Marylebone, London", notes: "35mm · brand storytelling" },
  { id: "p7", src: u("1524504388940-b1c1722653e1"), title: "Editorial Soft", category: "Portraits", location: "Brighton Seafront", notes: "85mm · overcast diffusion" },
  { id: "p8", src: u("1465495976277-4387d4b0b4c6"), title: "First Dance", category: "Events", location: "Edinburgh Old Town", notes: "50mm · ambient candlelight" },
  { id: "p9", src: u("1556761175-b413da4baf72"), title: "Founders at Work", category: "Commercial", location: "Bristol Harbourside", notes: "35mm · candid lifestyle" },
  { id: "p10", src: u("1494790108377-be9c29b29330"), title: "Bright Spirit", category: "Portraits", location: "Bath, Somerset", notes: "85mm · open shade" },
  { id: "p11", src: u("1511795409834-ef04bbd61622"), title: "Celebration Table", category: "Events", location: "Mayfair, London", notes: "24-70mm · flash bounce" },
  { id: "p12", src: u("1517841905240-472988babdf9"), title: "Monochrome Gaze", category: "Portraits", location: "Leeds City Centre", notes: "50mm · street portrait" },
];

// Demo leads spread over the current year so the dashboard charts have shape on first view.
function seedBookings(): Booking[] {
  const y = new Date().getFullYear();
  const rows: [string, number, number, number, string, Status][] = [
    ["Charlotte Hayes", 0, 1, 14, "London, SW1A", "Completed"],
    ["Oliver Bennett", 1, 2, 8, "Manchester, M1", "Completed"],
    ["Amelia Clarke", 2, 3, 21, "Bristol, BS1", "Completed"],
    ["Harry Walsh", 0, 4, 5, "Bath, BA1", "Completed"],
    ["Isla Morgan", 1, 5, 17, "Edinburgh, EH1", "Completed"],
    ["Northcote & Co", 2, 6, 2, "Leeds, LS1", "Completed"],
    ["Sophie Turner", 1, 6, 28, "Cotswolds, GL54", "Completed"],
    ["Jack Robinson", 0, 7, 12, "Brighton, BN1", "Completed"],
    ["Emily Shaw", 1, 8, 6, "York, YO1", "Completed"],
    ["Harlow Studio Ltd", 2, 9, 19, "London, EC2A", "Completed"],
    ["Grace Patel", 0, 10, 3, "Birmingham, B1", "Confirmed"],
    ["Thomas Reid", 1, 11, 13, "Glasgow, G1", "Confirmed"],
    ["Lily Evans", 0, 12, 20, "Oxford, OX1", "Pending"],
    ["Maple & Moss", 2, 12, 9, "Cambridge, CB2", "Confirmed"],
    ["Freya Douglas", 1, 12, 27, "Cardiff, CF10", "Pending"],
  ];
  return rows.map(([name, pi, m, d, location, status], i) => {
    const p = DEFAULT_PACKAGES[pi] ?? DEFAULT_PACKAGES[0]!;
    const date = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return { id: `b${i}`, name, contact: "07700 900" + String(100 + i), pkg: p.name, price: p.price, category: p.category, date, location, notes: "", status, createdAt: Date.UTC(y, m - 1, d) - 864e6 };
  });
}

const DEFAULT_HERO: Hero = {
  headline: "Capturing Timeless Stories,",
  accent: "Wherever You Are.",
  subtext: "No fixed studio — I come to you. Homes, wild coastlines, grand venues and commercial spaces across the UK, photographed in natural light with an editorial eye.",
};

const KEY = "lp_state_v2";
const defaults = (): State => ({
  photos: DEFAULT_PHOTOS,
  whatsapp: "447700900077",
  packages: DEFAULT_PACKAGES,
  bookings: seedBookings(),
  hero: DEFAULT_HERO,
  photographer: "Alex",
});

const serverState: State = defaults();
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...defaults(), ...(JSON.parse(raw) as Partial<State>) } : defaults();
  } catch {
    state = defaults();
  }
  return state;
}

function set(patch: Partial<State>) {
  state = { ...load(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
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

const uid = (p: string) => `${p}${Date.now()}${Math.floor(Math.random() * 1000)}`;

export const actions = {
  addPhoto: (p: Omit<Photo, "id">) => set({ photos: [{ ...p, id: uid("u") }, ...load().photos] }),
  toggleFeatured: (id: string) => set({ photos: load().photos.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)) }),
  deletePhoto: (id: string) => set({ photos: load().photos.filter((p) => p.id !== id) }),
  setWhatsapp: (n: string) => set({ whatsapp: n }),
  setHero: (hero: Hero) => set({ hero }),
  setPhotographer: (photographer: string) => set({ photographer }),
  updatePackage: (id: string, patch: Partial<Package>) => set({ packages: load().packages.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),
  addBooking: (b: Omit<Booking, "id" | "createdAt">) => set({ bookings: [{ ...b, id: uid("b"), createdAt: Date.now() }, ...load().bookings] }),
  setStatus: (id: string, status: Status) => set({ bookings: load().bookings.map((b) => (b.id === id ? { ...b, status } : b)) }),
  deleteBooking: (id: string) => set({ bookings: load().bookings.filter((b) => b.id !== id) }),
  reset: () => set(defaults()),
};

/** Revenue counts only bookings the photographer has confirmed or completed. */
export const isEarning = (b: Booking) => b.status !== "Pending";
export const revenue = (bookings: Booking[]) => bookings.filter(isEarning).reduce((s, b) => s + b.price, 0);

export function monthly(bookings: Booking[], year: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((m, i) => {
    const inMonth = bookings.filter((b) => {
      const d = new Date(b.date);
      return d.getFullYear() === year && d.getMonth() === i;
    });
    return { month: m, shoots: inMonth.length, revenue: revenue(inMonth) };
  });
}

export function normaliseUkNumber(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0")) d = "44" + d.slice(1);
  if (!d.startsWith("44") || d.length < 11 || d.length > 13) return null;
  return d;
}

export const gbp = (n: number, dp = 0) => `£${n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;

export const formatDate = (d: string) => {
  const t = new Date(d);
  return isNaN(t.getTime()) ? d : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function waUrl(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsappUrl(number: string, b: { name: string; contact?: string; pkg: string; date: string; location: string; notes: string }) {
  const lines = ["Hello! I'd like to book a shoot.", "", `Name: ${b.name}`];
  if (b.contact) lines.push(`Contact: ${b.contact}`);
  lines.push(`Package: ${b.pkg}`, `Preferred date: ${b.date}`, `Location: ${b.location}`);
  if (b.notes) lines.push(`Notes: ${b.notes}`);
  return waUrl(number, lines.join("\n"));
}

/** Client's own number for follow-up, if the contact field holds a UK phone. */
export function followUpUrl(b: Booking, fallback: string) {
  const n = normaliseUkNumber(b.contact) ?? fallback;
  return waUrl(n, `Hi ${b.name.split(" ")[0]}, thanks for your enquiry about the ${b.pkg} on ${formatDate(b.date)} in ${b.location}. I'd love to confirm the details with you!`);
}
