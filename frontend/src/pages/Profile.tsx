import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../auth";
import Avatar from "../components/Avatar";
import RequestSwapModal from "../components/RequestSwapModal";
import SkillTag from "../components/SkillTag";
import Stars from "../components/Stars";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  ShieldCheck,
} from "../components/icons";
import type { Review, Swap, User } from "../types";

function formatJoined(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function formatReviewDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const { id } = useParams();
  const userId = Number(id);
  const { user: me } = useAuth();

  const [profile, setProfile] = useState<User | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<User | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!Number.isFinite(userId)) {
      setError("That profile does not exist.");
      return;
    }
    let cancelled = false;
    setProfile(null);
    setError("");

    Promise.all([
      api<User>(`/users/${userId}`),
      api<Review[]>(`/users/${userId}/reviews`),
    ])
      .then(([person, personReviews]) => {
        if (cancelled) return;
        setProfile(person);
        setReviews(personReviews);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load profile.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  function handleCreated(swap: Swap) {
    setNotice(
      `Request sent — you offered ${swap.offered_skill.name} in exchange for ${swap.requested_skill.name}.`,
    );
    setTarget(null);
  }

  if (error) {
    return (
      <div className="empty-state card">
        <h3>Profile unavailable</h3>
        <p>{error}</p>
        <Link to="/explore" className="btn btn-secondary">
          Back to explore
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card profile-skeleton" aria-busy="true">
        <span className="skeleton-avatar" />
        <div className="skeleton-lines">
          <span className="skeleton-line w-40" />
          <span className="skeleton-line w-60" />
          <span className="skeleton-line w-30" />
        </div>
      </div>
    );
  }

  const isSelf = me?.id === profile.id;

  return (
    <>
      {notice ? <div className="alert alert-success">{notice}</div> : null}

      <Link to="/explore" className="back-link">
        <ArrowLeft size={15} />
        Back to explore
      </Link>

      <section className="profile-card card">
        <div className="profile-cover" aria-hidden="true">
          <span className="profile-cover-glow" />
        </div>
        <div className="profile-body">
          <span className="profile-avatar-frame">
            <Avatar name={profile.name} src={profile.avatar_url} size={96} />
          </span>

          <div className="profile-details">
            <div className="profile-name-row">
              <h1>{profile.name}</h1>
              {isSelf ? <span className="pill">You</span> : null}
            </div>
            {profile.headline ? (
              <p className="profile-headline">{profile.headline}</p>
            ) : null}
            <div className="profile-meta">
              {profile.location ? (
                <span>
                  <MapPin size={14} />
                  {profile.location}
                </span>
              ) : null}
              <span>
                <Calendar size={14} />
                Joined {formatJoined(profile.created_at)}
              </span>
            </div>
            <Stars value={profile.avg_rating} count={profile.review_count} size={15} />
          </div>

          <div className="profile-action">
            {isSelf ? (
              <Link to="/me" className="btn btn-secondary">
                Edit profile
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setTarget(profile)}
              >
                Request exchange
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="profile-layout">
        <div className="stack">
          <section className="card">
            <h2 className="panel-title">About</h2>
            <p className="profile-bio">
              {profile.bio || "This member has not written a bio yet."}
            </p>
          </section>

          <section className="card">
            <div className="panel-head">
              <div>
                <h2>Reviews</h2>
                <p>
                  {reviews.length} review{reviews.length === 1 ? "" : "s"} from
                  completed exchanges.
                </p>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="empty-state compact">
                <span className="empty-icon">
                  <ShieldCheck size={20} />
                </span>
                <h3>No reviews yet</h3>
                <p>Complete a swap together to leave the first one.</p>
              </div>
            ) : (
              <div className="review-list">
                {reviews.map((review) => (
                  <article key={review.id} className="review-item">
                    <div className="review-head">
                      <Avatar name={review.reviewer.name} size={34} />
                      <div className="review-author-block">
                        <Link
                          to={`/users/${review.reviewer.id}`}
                          className="review-author"
                        >
                          {review.reviewer.name}
                        </Link>
                        <span>{formatReviewDate(review.created_at)}</span>
                      </div>
                      <span
                        className="review-rating"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {"★".repeat(review.rating)}
                      </span>
                    </div>
                    {review.comment ? <p>{review.comment}</p> : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="stack">
          <section className="card">
            <h2 className="panel-title">Teaches</h2>
            {profile.offers.length === 0 ? (
              <p className="muted small">No skills listed yet.</p>
            ) : (
              <div className="skill-stack">
                {profile.offers.map((offer) => (
                  <div key={offer.id} className="skill-row">
                    <SkillTag skill={offer.skill} kind="offer" />
                    <span className="skill-level">{offer.level}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="panel-title">Wants to learn</h2>
            {profile.wants.length === 0 ? (
              <p className="muted small">No skills listed yet.</p>
            ) : (
              <div className="skill-stack">
                {profile.wants.map((want) => (
                  <div key={want.id} className="skill-row">
                    <SkillTag skill={want.skill} kind="want" />
                    <span className="skill-level">{want.level}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card side-note">
            <span className="side-note-icon">
              <ShieldCheck size={19} />
            </span>
            <h3>How exchanges work</h3>
            <p>
              Send a request with the skill you can offer. Once accepted, meet
              up, learn together, and review the swap.
            </p>
            <Link to="/#how-it-works" className="text-link">
              Learn more
              <ArrowRight size={14} />
            </Link>
          </section>
        </aside>
      </div>

      {target ? (
        <RequestSwapModal
          target={target}
          onClose={() => setTarget(null)}
          onCreated={handleCreated}
        />
      ) : null}
    </>
  );
}
