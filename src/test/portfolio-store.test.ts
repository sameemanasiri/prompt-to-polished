import { describe, expect, it } from "vitest";
import { buildWhatsappUrl, normaliseUkNumber } from "@/lib/portfolio-store";

describe("whatsapp", () => {
  it("normalises UK numbers", () => {
    expect(normaliseUkNumber("07700 900077")).toBe("447700900077");
    expect(normaliseUkNumber("+44 7700 900077")).toBe("447700900077");
    expect(normaliseUkNumber("12345")).toBeNull();
  });
  it("builds encoded wa.me link with all details", () => {
    const url = buildWhatsappUrl("447700900077", { name: "Jo & Co", pkg: "Signature Event Coverage", date: "2027-01-02", location: "London, SW1A", notes: "" });
    expect(url.startsWith("https://wa.me/447700900077?text=")).toBe(true);
    const text = decodeURIComponent(url.split("text=")[1] ?? "");
    expect(text).toContain("Name: Jo & Co");
    expect(text).toContain("Location: London, SW1A");
  });
});
