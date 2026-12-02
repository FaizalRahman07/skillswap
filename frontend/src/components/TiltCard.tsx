import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useRef, type ReactNode } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  reveal?: boolean;
  delay?: number;
  hoverScale?: number;
}

export default function TiltCard({
  children,
  className = "",
  maxTilt = 6,
  reveal = true,
  delay = 0,
  hoverScale = 1.012,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, {
    stiffness: 150,
    damping: 18,
    mass: 0.4,
  });
  const rotateY = useSpring(rawRotateY, {
    stiffness: 150,
    damping: 18,
    mass: 0.4,
  });

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set(-(py - 0.5) * maxTilt * 2);
    ref.current.style.setProperty("--glare-x", `${px * 100}%`);
    ref.current.style.setProperty("--glare-y", `${py * 100}%`);
  }

  function reset() {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }

  return (
    <motion.div
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
      initial={reveal && !reduce ? { opacity: 0, y: 22 } : false}
      whileInView={reveal && !reduce ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { scale: hoverScale }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      <span className="tilt-glare" aria-hidden="true" />
      {children}
    </motion.div>
  );
}
