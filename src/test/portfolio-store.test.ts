import { describe, expect, it } from "vitest";
import { buildWhatsappUrl, monthly, normaliseUkNumber, revenue, type Booking } from "@/lib/portfolio-store";

const b = (price: number, status: Booking["status"], date = "2026-03-10"): Booking => ({
  id: String(price), name: "A", contact: "", pkg: "P", price, category: "Portraits", date, location: "L", notes: "", status, createdAt: 0,
});

describe("whatsapp", () => {
  it("normalises UK numbers", () => {
    expect(normaliseUkNumber("07700 900077")).toBe("447700900077");
    expect(normaliseUkNumber("+44 7700 900077")).toBe("447700900077");
    expect(normaliseUkNumber("12345")).toBeNull();
  });
  it("builds encoded wa.me link with all details", () => {
    const url = buildWhatsappUrl("447700900077", { name: "Jo & Co", contact: "jo@x.com", pkg: "Signature Event", date: "2027-01-02", location: "London, SW1A", notes: "" });
    expect(url.startsWith("https://wa.me/447700900077?text=")).toBe(true);
    const text = decodeURIComponent(url.split("text=")[1] ?? "");
    expect(text).toContain("Name: Jo & Co");
    expect(text).toContain("Contact: jo@x.com");
  });
});

describe("revenue", () => {
  it("counts confirmed and completed bookings, not pending", () => {
    expect(revenue([b(195, "Pending"), b(450, "Confirmed"), b(650, "Completed")])).toBe(1100);
  });
  it("groups by month of the shoot date", () => {
    const m = monthly([b(450, "Confirmed", "2026-03-01"), b(195, "Pending", "2026-03-20")], 2026);
    expect(m[2]).toEqual({ month: "Mar", shoots: 2, revenue: 450 });
  });
});
