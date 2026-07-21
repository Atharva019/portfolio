import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import About from "@/components/About";
import WorkGrid from "@/components/WorkGrid";
import Contact from "@/components/Contact";
import SmoothScroll from "@/components/SmoothScroll";
import Reveal from "@/components/Reveal";

export default function Home() {
  return (
    <SmoothScroll>
      <Reveal />
      <Nav />
      <Hero />
      <SelectedWork />
      <About />
      <WorkGrid />
      <Contact />
      <footer className="site-foot wrap">
        <span>© {new Date().getFullYear()} Atharva</span>
        <span>AI/ML · GenAI · Android</span>
      </footer>
    </SmoothScroll>
  );
}
