import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowLeftRight,
  CheckCircle2,
  Code2,
  Palette,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import Avatar from "./Avatar";

type Phase = "idle" | "exchange" | "success";

const exchangeEase = [0.22, 1, 0.36, 1] as const;

export default function SkillExchangeAnimation() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView) {
      setPhase("idle");
      return;
    }
    if (reduce) {
      setPhase("success");
      return;
    }

    let cancelled = false;
    let successTimer = 0;
    let loopTimer = 0;

    const run = () => {
      if (cancelled) return;
      setCycle((value) => value + 1);
      setPhase("exchange");
      successTimer = window.setTimeout(() => {
        if (!cancelled) setPhase("success");
      }, 2800);
      loopTimer = window.setTimeout(run, 9800);
    };

    run();

    return () => {
      cancelled = true;
      window.clearTimeout(successTimer);
      window.clearTimeout(loopTimer);
      setPhase("idle");
    };
  }, [inView, reduce]);

  return (
    <div ref={ref} className={`signature-exchange phase-${phase}`}>
      <div className="signature-halo" aria-hidden="true" />
      <div className="signature-grid" aria-hidden="true" />

      <motion.div
        className="exchange-person exchange-person-a"
        initial={reduce ? false : { opacity: 0, x: -32, rotateY: 8 }}
        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.7, ease: exchangeEase }}
      >
        <div className="exchange-person-head">
          <span className="exchange-avatar">
            <Avatar name="Aisha Rahman" size={48} />
            <span className="exchange-status" />
          </span>
          <div>
            <strong>Aisha Rahman</strong>
            <span>Frontend developer</span>
          </div>
          <span className="exchange-online">online</span>
        </div>
        <div className="exchange-skill-list">
          <div className="exchange-skill exchange-skill-offer">
            <span className="exchange-skill-icon">
              <Code2 size={15} />
            </span>
            <span className="exchange-skill-copy">
              <span>Offers</span>
              <strong>Python</strong>
            </span>
            <span className="exchange-skill-level">expert</span>
          </div>
          <div className="exchange-skill exchange-skill-want">
            <span className="exchange-skill-icon">
              <Palette size={15} />
            </span>
            <span className="exchange-skill-copy">
              <span>Wants to learn</span>
              <strong>UI Design</strong>
            </span>
            <span className="exchange-skill-level">beginner</span>
          </div>
        </div>
      </motion.div>

      <div className="exchange-rail" aria-hidden="true">
        <svg
          className="exchange-rail-lines"
          viewBox="0 0 280 200"
          fill="none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="exchangeRailA" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#8B5CF6" stopOpacity="0" />
              <stop offset="0.5" stopColor="#A78BFA" stopOpacity="0.9" />
              <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="exchangeRailB" x1="1" y1="1" x2="0" y2="0">
              <stop stopColor="#8B5CF6" stopOpacity="0" />
              <stop offset="0.5" stopColor="#22D3EE" stopOpacity="0.6" />
              <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            className="exchange-path exchange-path-a"
            d="M4 114 C 72 54, 208 54, 276 114"
            stroke="url(#exchangeRailA)"
            strokeWidth="1.4"
          />
          <path
            className="exchange-path exchange-path-b"
            d="M4 86 C 72 146, 208 146, 276 86"
            stroke="url(#exchangeRailB)"
            strokeWidth="1.1"
          />
          <circle cx="140" cy="100" r="46" stroke="rgba(167,139,250,0.16)" />
          <circle
            cx="140"
            cy="100"
            r="62"
            stroke="rgba(167,139,250,0.1)"
            strokeDasharray="2 8"
          />
        </svg>

        <span className="exchange-orbit exchange-orbit-a">
          <Code2 size={13} />
        </span>
        <span className="exchange-orbit exchange-orbit-b">
          <Palette size={13} />
        </span>

        <AnimatePresence>
          {phase === "exchange" ? (
            <motion.span
              key={`python-${cycle}`}
              className="exchange-token exchange-token-python"
              initial={{ x: -96, y: 24, opacity: 0, scale: 0.8 }}
              animate={{
                x: 96,
                y: -24,
                opacity: [0, 1, 1, 0],
                scale: [0.8, 1, 1, 0.82],
              }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 2.35, ease: exchangeEase }}
            >
              <Code2 size={12} />
              Python
            </motion.span>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "exchange" ? (
            <motion.span
              key={`design-${cycle}`}
              className="exchange-token exchange-token-design"
              initial={{ x: 96, y: 24, opacity: 0, scale: 0.8 }}
              animate={{
                x: -96,
                y: -24,
                opacity: [0, 1, 1, 0],
                scale: [0.8, 1, 1, 0.82],
              }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 2.35, delay: 0.36, ease: exchangeEase }}
            >
              <Palette size={12} />
              UI Design
            </motion.span>
          ) : null}
        </AnimatePresence>

        <motion.span
          className="exchange-hub"
          animate={
            reduce
              ? undefined
              : {
                  boxShadow: [
                    "0 0 0 rgba(139,92,246,0)",
                    "0 0 34px rgba(139,92,246,0.42)",
                    "0 0 0 rgba(139,92,246,0)",
                  ],
                }
          }
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowLeftRight size={18} />
        </motion.span>
      </div>

      <motion.div
        className="exchange-person exchange-person-b"
        initial={reduce ? false : { opacity: 0, x: 32, rotateY: -8 }}
        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.7, delay: 0.08, ease: exchangeEase }}
      >
        <div className="exchange-person-head">
          <span className="exchange-avatar">
            <Avatar name="Marco Silva" size={48} />
            <span className="exchange-status" />
          </span>
          <div>
            <strong>Marco Silva</strong>
            <span>Design lead</span>
          </div>
          <span className="exchange-online">online</span>
        </div>
        <div className="exchange-skill-list">
          <div className="exchange-skill exchange-skill-offer">
            <span className="exchange-skill-icon">
              <Palette size={15} />
            </span>
            <span className="exchange-skill-copy">
              <span>Offers</span>
              <strong>UI Design</strong>
            </span>
            <span className="exchange-skill-level">expert</span>
          </div>
          <div className="exchange-skill exchange-skill-want">
            <span className="exchange-skill-icon">
              <Code2 size={15} />
            </span>
            <span className="exchange-skill-copy">
              <span>Wants to learn</span>
              <strong>Python</strong>
            </span>
            <span className="exchange-skill-level">beginner</span>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {phase === "success" ? (
          <motion.div
            className="exchange-success"
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.5, ease: exchangeEase }}
            role="status"
          >
            <span className="exchange-success-icon">
              <CheckCircle2 size={18} />
            </span>
            <span>
              <strong>Skills Successfully Exchanged</strong>
              <span>Python ↔ UI Design · a perfect mutual match</span>
            </span>
            <Sparkles size={16} className="exchange-success-spark" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
