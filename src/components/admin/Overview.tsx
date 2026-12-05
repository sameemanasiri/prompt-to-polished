import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Calendar, Camera, Clock, PoundSterling, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { CATEGORIES, formatDate, gbp, monthly, useStore } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";
import { Card, PageHeader, StatusBadge } from "./ui";

const AMBER = "oklch(0.8 0.13 88)";
const DONUT = [AMBER, "oklch(0.65 0.12 60)", "oklch(0.5 0.02 286)"];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function pct(now: number, prev: number) {
  if (prev === 0) return now > 0 ? 100 : 0;
  return ((now - prev) / prev) * 100;
}

export function Overview({ onViewAll }: { onViewAll: () => void }) {
  const { bookings, photos, photographer } = useStore();
  const now = new Date();
  const year = now.getFullYear();
  const m = monthly(bookings, year);
  const cur = m[now.getMonth()];
  const prev = m[now.getMonth() - 1];
  const totalRevenue = m.reduce((s, x) => s + x.revenue, 0);
  const pending = bookings.filter((b) => b.status === "Pending").length;
  const series = m.slice(0, now.getMonth() + 1);

  const kpis: { label: string; value: string; trend: number; icon: LucideIcon; data: number[] }[] = [
    { label: "Estimated Revenue", value: gbp(totalRevenue, 2), trend: pct(cur?.revenue ?? 0, prev?.revenue ?? 0), icon: PoundSterling, data: series.map((x) => x.revenue) },
    { label: "Total Bookings", value: String(bookings.length), trend: pct(cur?.shoots ?? 0, prev?.shoots ?? 0), icon: Calendar, data: series.map((x) => x.shoots) },
    { label: "Pending WhatsApp Leads", value: String(pending), trend: 0, icon: Clock, data: series.map((x) => x.shoots) },
    { label: "Live Portfolio Photos", value: String(photos.length), trend: 0, icon: Camera, data: [3, 5, 6, 8, 9, 10, photos.length] },
  ];

  const donut = CATEGORIES.map((c) => ({ name: c, value: bookings.filter((b) => b.category === c).length }));
  const donutTotal = donut.reduce((s, d) => s + d.value, 0) || 1;
  const recent = [...bookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${photographer}`}
        subtitle="Here's what's happening with your photography bookings today."
        right={<span className="hidden rounded-full border border-border bg-card px-4 py-2 text-xs text-muted-foreground sm:block">{now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</span>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{k.label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold/10 text-gold"><k.icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight">{k.value}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              {k.label === "Pending WhatsApp Leads" ? (
                <span className="text-xs text-muted-foreground">Awaiting confirmation</span>
              ) : k.label === "Live Portfolio Photos" ? (
                <span className="text-xs text-muted-foreground">Published on site</span>
              ) : (
                <span className={cn("flex items-center gap-1 text-xs", k.trend >= 0 ? "text-[oklch(0.78_0.15_150)]" : "text-destructive")}>
                  {k.trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {k.trend >= 0 ? "+" : ""}{k.trend.toFixed(1)}% <span className="text-muted-foreground">vs last month</span>
                </span>
              )}
              <div className="h-8 w-20 shrink-0">
                <ResponsiveContainer>
                  <AreaChart data={k.data.map((v, i) => ({ i, v }))}>
                    <defs><linearGradient id={`g${k.label.length}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={AMBER} stopOpacity={0.4} /><stop offset="100%" stopColor={AMBER} stopOpacity={0} /></linearGradient></defs>
                    <Area dataKey="v" stroke={AMBER} strokeWidth={1.5} fill={`url(#g${k.label.length})`} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[65fr_35fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold">Monthly Bookings & Revenue</h2>
            <span className="text-xs text-muted-foreground">{year}</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={m} margin={{ left: -10, right: 0, top: 10 }}>
                <CartesianGrid vertical={false} stroke="oklch(0.274 0.006 286)" strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "oklch(0.712 0.013 286)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "oklch(0.712 0.013 286)", fontSize: 12 }} tickFormatter={(v: number) => `£${v}`} />
                <Tooltip
                  cursor={{ fill: "oklch(1 0 0 / 4%)" }}
                  content={({ active, payload }) => {
                    const d = payload?.[0]?.payload as { month: string; revenue: number; shoots: number } | undefined;
                    if (!active || !d) return null;
                    return (
                      <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
                        <p className="font-medium">{d.month} {year}</p>
                        <p className="mt-1 text-gold">{gbp(d.revenue, 2)}</p>
                        <p className="text-muted-foreground">{d.shoots} shoot{d.shoots === 1 ? "" : "s"}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="revenue" fill={AMBER} radius={[6, 6, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 font-sans text-base font-semibold">Shoots by Category</h2>
          <div className="relative h-48">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={donut} dataKey="value" innerRadius={58} outerRadius={80} paddingAngle={3} stroke="none" isAnimationActive={false}>
                  {donut.map((d, i) => <Cell key={d.name} fill={DONUT[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><p className="text-2xl font-semibold">{bookings.length}</p><p className="text-xs text-muted-foreground">shoots</p></div>
            </div>
          </div>
          <ul className="mt-4 space-y-2.5">
            {donut.map((d, i) => (
              <li key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: DONUT[i] }} />{d.name}</span>
                <span className="text-muted-foreground">{Math.round((d.value / donutTotal) * 100)}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-base font-semibold">Recent Booking Inquiries</h2>
          <button onClick={onViewAll} className="text-sm text-gold hover:underline">View All →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="pb-3 font-normal">Client</th><th className="pb-3 font-normal">Package</th><th className="pb-3 font-normal">Date</th><th className="pb-3 font-normal">Location</th><th className="pb-3 font-normal">Status</th></tr></thead>
            <tbody className="divide-y divide-border">
              {recent.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-medium">{b.name}</td>
                  <td className="py-3 text-muted-foreground">{b.pkg}</td>
                  <td className="py-3 text-muted-foreground">{formatDate(b.date)}</td>
                  <td className="py-3 text-muted-foreground">{b.location}</td>
                  <td className="py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
