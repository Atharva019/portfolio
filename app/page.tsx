import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import About from "@/components/About";
import WorkGrid from "@/components/WorkGrid";
import Contact from "@/components/Contact";

// Nav, SmoothScroll, Reveal and the footer are the shell — see app/layout.tsx.
export default function Home() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <About />
      <WorkGrid />
      <Contact />
    </>
  );
}
