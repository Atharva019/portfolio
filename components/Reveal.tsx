"use client";

import { useEffect } from "react";

/**
 * Ports the prototype's scroll-reveal: adds `.in` to every `.reveal` element as
 * it enters the viewport. IntersectionObserver reads real scroll position, so it
 * works alongside Lenis without wiring into GSAP. Reduced-motion is handled in
 * CSS (`.reveal` is forced visible there), so this is a no-op enhancement.
 */
export default function Reveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
