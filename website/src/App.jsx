import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function App() {
  const [service, setService] = useState("");
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Work />
        <Services onPick={setService} />
        <Contact service={service} />
      </main>
      <Footer />
    </>
  );
}
