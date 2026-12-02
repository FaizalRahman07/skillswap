import { motion } from "framer-motion";
import { Activity, ArrowUpRight, Gauge, Sparkles } from "lucide-react";

import type { Swap, User } from "../types";
import AnimatedCounter from "./AnimatedCounter";
import TiltCard from "./TiltCard";

interface ExchangeInsightsProps {
  swaps: Swap[];
  user: User;
}

const CHART_ROWS = [
  { key: "pending", label: "Pending", tone: "amber" },
  { key: "accepted", label: "Active", tone: "green" },
  { key: "completed", label: "Completed", tone: "violet" },
] as const;

export default function ExchangeInsights({
  swaps,
  user,
}: ExchangeInsightsProps) {
  const counts = {
    pending: swaps.filter((swap) => swap.status === "pending").length,
    accepted: swaps.filter((swap) => swap.status === "accepted").length,
    completed: swaps.filter((swap) => swap.status === "completed").length,
  };
  const total = swaps.length;
  const max = Math.max(1, ...Object.values(counts));
  const completionRate = total ? Math.round((counts.completed / total) * 100) : 0;

  const profileFields = [
    user.name,
    user.headline,
    user.location,
    user.avatar_url,
    user.bio,
    user.offers.length > 0 ? "offers" : "",
    user.wants.length > 0 ? "wants" : "",
  ];
  const profileStrength = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100,
  );

  return (
    <div className="insights-grid">
      <TiltCard className="card insight-card" maxTilt={4} delay={0.04}>
        <div className="insight-head">
          <span className="insight-icon">
            <Activity size={17} />
          </span>
          <div>
            <h2>Exchange momentum</h2>
            <p>Your live swap pipeline.</p>
          </div>
          <span className="insight-total">
            <AnimatedCounter value={total} />
            <span>total</span>
          </span>
        </div>

        <div className="momentum-chart">
          {CHART_ROWS.map((row, index) => {
            const value = counts[row.key];
            const percent = total ? Math.max(6, (value / max) * 100) : 4;
            return (
              <div key={row.key} className="momentum-row">
                <div className="momentum-label">
                  <span className={`momentum-dot tone-${row.tone}`} />
                  {row.label}
                </div>
                <div className="momentum-track">
                  <motion.span
                    className={`momentum-fill tone-${row.tone}`}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${percent}%` }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 1.1,
                      delay: 0.12 + index * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </div>
                <strong className="momentum-value">
                  <AnimatedCounter value={value} duration={0.8} />
                </strong>
              </div>
            );
          })}
        </div>

        <div className="insight-foot">
          <span>
            <Sparkles size={13} />
            {completionRate >= 50
              ? "Your exchange rhythm is strong."
              : "Complete a swap to build momentum."}
          </span>
          <span className="insight-rate">
            <AnimatedCounter value={completionRate} suffix="%" />
            <span>completion</span>
          </span>
        </div>
      </TiltCard>

      <TiltCard className="card insight-card" maxTilt={4} delay={0.12}>
        <div className="insight-head">
          <span className="insight-icon">
            <Gauge size={17} />
          </span>
          <div>
            <h2>Profile strength</h2>
            <p>Better profiles attract better matches.</p>
          </div>
          <ArrowUpRight size={16} className="insight-arrow" />
        </div>

        <div className="strength-body">
          <div className="strength-ring">
            <svg viewBox="0 0 110 110" aria-hidden="true">
              <circle className="strength-track" cx="55" cy="55" r="44" />
              <motion.circle
                className="strength-fill"
                cx="55"
                cy="55"
                r="44"
                pathLength={100}
                strokeDasharray={100}
                initial={{ strokeDashoffset: 100 }}
                whileInView={{ strokeDashoffset: 100 - profileStrength }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 1.25,
                  delay: 0.18,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </svg>
            <span className="strength-value">
              <AnimatedCounter value={profileStrength} suffix="%" />
              <span>complete</span>
            </span>
          </div>

          <div className="strength-copy">
            <strong>
              {profileStrength >= 85
                ? "Ready to be discovered"
                : profileStrength >= 55
                  ? "Almost match-ready"
                  : "Add a little more detail"}
            </strong>
            <p>
              {profileStrength >= 85
                ? "Your profile gives people everything they need to say yes."
                : "Headline, bio, location and skills all help people find you."}
            </p>
            <div className="strength-bar">
              <motion.span
                initial={{ width: 0 }}
                whileInView={{ width: `${profileStrength}%` }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 1.1,
                  delay: 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>
            <div className="strength-meta">
              <span>{user.offers.length} teaching</span>
              <span>{user.wants.length} learning</span>
              <span>{user.review_count} reviews</span>
            </div>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}
