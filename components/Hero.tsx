"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Portfolio } from "@/lib/content";

const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export default function Hero({ profile }: Pick<Portfolio, "profile">) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(() => setReady(true), { timeout: 1800 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(id);
  }, []);

  return (
    <header className="hero">
      {ready && <ParticleField />}
      <div className="wrap hero-content">
        <div className="eyebrow">{profile.specialty}</div>
        <h1 className="hero-title">
          <span className="mark">{profile.name}</span>
          <br />
          {profile.headline}
        </h1>
        <p className="sub">{profile.intro}</p>
      </div>
      <div className="scroll-cue"><div className="bar" />Scroll</div>
    </header>
  );
}
