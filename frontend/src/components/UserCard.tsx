import { Link } from "react-router-dom";

import type { User } from "../types";
import Avatar from "./Avatar";
import SkillTag from "./SkillTag";
import Stars from "./Stars";
import TiltCard from "./TiltCard";
import { ArrowRight, MapPin, Sparkles } from "./icons";

interface UserCardProps {
  user: User;
  onRequest: (user: User) => void;
  index?: number;
}

export default function UserCard({ user, onRequest, index = 0 }: UserCardProps) {
  const match = user.match;

  return (
    <TiltCard
      className="user-card card"
      maxTilt={5}
      delay={Math.min(index * 0.06, 0.3)}
    >
      <div className="user-card-top">
        <Avatar name={user.name} src={user.avatar_url} size={50} />
        <div className="user-card-identity">
          <div className="user-card-name-row">
            <Link to={`/users/${user.id}`} className="user-card-name">
              {user.name}
            </Link>
            {match?.mutual ? (
              <span className="match-pill">
                <Sparkles size={11} />
                Mutual
              </span>
            ) : null}
          </div>
          <p className="user-card-headline">{user.headline || "Skill swapper"}</p>
          <div className="user-card-meta">
            {user.location ? (
              <span>
                <MapPin size={12} />
                {user.location}
              </span>
            ) : null}
            <Stars value={user.avg_rating} count={user.review_count} size={12} />
          </div>
        </div>
      </div>

      {match ? (
        <div className={`match-note${match.mutual ? " mutual" : ""}`}>
          <span className="match-note-label">
            {match.mutual ? "Perfect match" : "Skill overlap"}
          </span>
          <p>
            {match.they_offer.length > 0 ? (
              <>
                They teach <strong>{match.they_offer.map((s) => s.name).join(", ")}</strong>
              </>
            ) : null}
            {match.they_offer.length > 0 && match.they_want.length > 0 ? " · " : null}
            {match.they_want.length > 0 ? (
              <>
                they want <strong>{match.they_want.map((s) => s.name).join(", ")}</strong>
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      <div className="user-card-skills">
        <div className="skill-group">
          <span className="mini-label">Teaches</span>
          <div className="tag-row">
            {user.offers.slice(0, 4).map((offer) => (
              <SkillTag key={offer.id} skill={offer.skill} kind="offer" />
            ))}
            {user.offers.length === 0 ? (
              <span className="muted small">Nothing listed yet</span>
            ) : null}
            {user.offers.length > 4 ? (
              <span className="tag tag-neutral">+{user.offers.length - 4}</span>
            ) : null}
          </div>
        </div>

        <div className="skill-group">
          <span className="mini-label">Wants to learn</span>
          <div className="tag-row">
            {user.wants.slice(0, 4).map((want) => (
              <SkillTag key={want.id} skill={want.skill} kind="want" />
            ))}
            {user.wants.length === 0 ? (
              <span className="muted small">Nothing listed yet</span>
            ) : null}
            {user.wants.length > 4 ? (
              <span className="tag tag-neutral">+{user.wants.length - 4}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="user-card-footer">
        <Link to={`/users/${user.id}`} className="btn btn-secondary btn-sm">
          View profile
        </Link>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onRequest(user)}
        >
          Request exchange
          <ArrowRight size={14} />
        </button>
      </div>
    </TiltCard>
  );
}
