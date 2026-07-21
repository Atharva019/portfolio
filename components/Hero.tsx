"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

// WebGL is client-only — never render the Canvas on the server.
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const split = new SplitText("h1.hero-title", { type: "lines,chars", linesClass: "hero-line" });
      gsap.set(".hero-line", { overflow: "hidden" });

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(split.chars, { yPercent: 120, duration: 1, stagger: 0.02 })
        .from(".eyebrow", { opacity: 0, y: 16, duration: 0.8 }, 0.2)
        .from(".hero .sub", { opacity: 0, y: 16, duration: 0.8 }, 0.4)
        .from(".scroll-cue", { opacity: 0, duration: 0.8 }, 0.7);

      return () => split.revert();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <header className="hero" ref={root}>
      <ParticleField />
      <div className="wrap hero-content">
        <div className="eyebrow">AI/ML · GenAI · Android</div>
        <h1 className="hero-title">
          <span className="mark">Atharva</span>
          <br />
          builds things
        </h1>
        <p className="sub">
          Engineer working at the intersection of machine learning and mobile —
          from GenAI systems to Android apps that ship. Move your cursor through
          the field.
        </p>
      </div>
      <div className="scroll-cue">
        <div className="bar" />
        Scroll
      </div>
    </header>
  );
}
