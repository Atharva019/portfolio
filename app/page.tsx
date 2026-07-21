import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <SmoothScroll>
      <Nav />
      <Hero />
      {/* Sections 2–6 (selected work, about, grid, contact) follow the same system. */}
    </SmoothScroll>
  );
}
