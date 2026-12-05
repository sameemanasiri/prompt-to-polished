import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Portfolio } from "@/components/site/Portfolio";
import { Packages } from "@/components/site/Packages";
import { About } from "@/components/site/About";
import { Booking } from "@/components/site/Booking";
import { Footer, WhatsAppFloat } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aurelian — On-Location Photography UK" },
      { name: "description", content: "Luxury on-location portrait, event and commercial photography anywhere in the UK. Book via WhatsApp." },
    ],
  }),
  component: Index,
});

function Index() {
  const [pkg, setPkg] = useState("");
  const select = (name: string) => {
    setPkg(name);
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <main>
      <Navbar />
      <Hero />
      <Portfolio />
      <Packages onSelect={select} />
      <About />
      <Booking pkg={pkg} setPkg={setPkg} />
      <Footer />
      <WhatsAppFloat />
    </main>
  );
}
