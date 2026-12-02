import { useEffect, useRef } from "react";

const PARTICLES = [
  { x: 8, y: 22, size: 2, delay: 0, duration: 18, opacity: 0.45 },
  { x: 16, y: 72, size: 3, delay: 4, duration: 24, opacity: 0.3 },
  { x: 26, y: 38, size: 2, delay: 7, duration: 20, opacity: 0.5 },
  { x: 38, y: 84, size: 2, delay: 2, duration: 16, opacity: 0.32 },
  { x: 46, y: 16, size: 3, delay: 9, duration: 26, opacity: 0.4 },
  { x: 57, y: 62, size: 2, delay: 5, duration: 21, opacity: 0.48 },
  { x: 64, y: 32, size: 2, delay: 11, duration: 17, opacity: 0.28 },
  { x: 71, y: 78, size: 3, delay: 3, duration: 23, opacity: 0.42 },
  { x: 81, y: 48, size: 2, delay: 8, duration: 19, opacity: 0.36 },
  { x: 88, y: 14, size: 2, delay: 6, duration: 25, opacity: 0.5 },
  { x: 92, y: 86, size: 2, delay: 1, duration: 22, opacity: 0.3 },
  { x: 34, y: 58, size: 1, delay: 12, duration: 15, opacity: 0.55 },
  { x: 75, y: 24, size: 1, delay: 10, duration: 18, opacity: 0.4 },
  { x: 53, y: 90, size: 2, delay: 14, duration: 27, opacity: 0.34 },
];

export default function AnimatedBackground() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let frame = 0;
    let visible = false;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const root = document.documentElement;
        root.style.setProperty("--pointer-x", `${event.clientX}px`);
        root.style.setProperty("--pointer-y", `${event.clientY}px`);

        if (spotlightRef.current) {
          spotlightRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
          if (!visible) {
            spotlightRef.current.style.opacity = "1";
            visible = true;
          }
        }
      });
    };

    const onLeave = () => {
      if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
      visible = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="ambient" aria-hidden="true">
      <div className="ambient-base" />
      <div className="ambient-grid" />
      <div className="ambient-aurora aurora-a" />
      <div className="ambient-aurora aurora-b" />
      <div className="ambient-aurora aurora-c" />
      <div className="ambient-orb orb-a" />
      <div className="ambient-orb orb-b" />
      <div className="ambient-orb orb-c" />
      <div className="ambient-beams">
        <span className="ambient-beam beam-a" />
        <span className="ambient-beam beam-b" />
        <span className="ambient-beam beam-c" />
      </div>
      <div className="ambient-particles">
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            className="ambient-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
            }}
          />
        ))}
      </div>
      <div className="ambient-pointer-glow" />
      <div ref={spotlightRef} className="cursor-spotlight" />
    </div>
  );
}
