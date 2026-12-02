import { Link } from "react-router-dom";

interface LogoProps {
  to?: string;
  compact?: boolean;
}

export default function Logo({ to = "/", compact = false }: LogoProps) {
  return (
    <Link to={to} className="logo" aria-label="SkillSwap — home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8h14" />
          <path d="m15 5 3 3-3 3" />
          <path d="M20 16H6" />
          <path d="m9 13-3 3 3 3" />
        </svg>
      </span>
      {!compact ? (
        <span className="logo-text">
          Skill<span>Swap</span>
        </span>
      ) : null}
    </Link>
  );
}
