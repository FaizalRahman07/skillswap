import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../auth";
import Avatar from "../components/Avatar";
import ReviewModal from "../components/ReviewModal";
import SkillTag from "../components/SkillTag";
import { Inbox, Repeat } from "../components/icons";
import type { Review, Swap, SwapStatus } from "../types";

type Tab = "all" | "incoming" | "outgoing";

const STATUS_LABEL: Record<SwapStatus, string> = {
  pending: "Pending",
  accepted: "Active",
  declined: "Declined",
  cancelled: "Cancelled",
  completed: "Completed",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RequestsPage() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState<Swap[] | null>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [reviewFor, setReviewFor] = useState<Swap | null>(null);

  useEffect(() => {
    api<Swap[]>("/swaps?box=all")
      .then(setSwaps)
      .catch((err) => {
        setSwaps([]);
        setError(err instanceof Error ? err.message : "Could not load requests.");
      });
  }, []);

  if (!user) return null;

  async function changeStatus(swap: Swap, status: SwapStatus) {
    setBusyId(swap.id);
    setError("");
    try {
      const updated = await api<Swap>(`/swaps/${swap.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setSwaps(
        (current) =>
          current?.map((item) => (item.id === updated.id ? updated : item)) ?? null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the request.");
    } finally {
      setBusyId(null);
    }
  }

  function handleReviewed(review: Review) {
    if (!reviewFor) return;
    setSwaps(
      (current) =>
        current?.map((item) =>
          item.id === reviewFor.id
            ? { ...item, reviews: [...item.reviews, review] }
            : item,
        ) ?? null,
    );
    setReviewFor(null);
  }

  const all = swaps ?? [];
  const incoming = all.filter((swap) => swap.receiver.id === user.id);
  const outgoing = all.filter((swap) => swap.sender.id === user.id);

  const visible =
    tab === "incoming" ? incoming : tab === "outgoing" ? outgoing : all;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Exchanges</span>
          <h1 className="page-title">Swap requests</h1>
          <p className="page-subtitle">
            Accept a request to start a swap, then mark it complete when you are
            both done.
          </p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="tabs" role="tablist">
        {(
          [
            ["all", "All", all.length],
            ["incoming", "Incoming", incoming.length],
            ["outgoing", "Sent", outgoing.length],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? "tab tab-active" : "tab"}
            onClick={() => setTab(key)}
          >
            {label}
            <span className="tab-count">{count}</span>
          </button>
        ))}
      </div>

      {swaps === null ? (
        <div className="stack">
          {[0, 1].map((key) => (
            <div key={key} className="card skeleton-card short" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <Inbox size={22} />
          </span>
          <h3>No swaps here yet</h3>
          <p>
            {tab === "incoming"
              ? "When someone wants to learn from you, their request will land here."
              : tab === "outgoing"
                ? "You have not sent any requests yet."
                : "Find someone whose skills line up with yours and propose a swap."}
          </p>
          <Link to="/explore" className="btn btn-primary">
            Browse swappers
          </Link>
        </div>
      ) : (
        <div className="stack">
          {visible.map((swap) => {
            const isSender = swap.sender.id === user.id;
            const other = isSender ? swap.receiver : swap.sender;
            const give = isSender ? swap.offered_skill : swap.requested_skill;
            const get = isSender ? swap.requested_skill : swap.offered_skill;
            const myReview = swap.reviews.find(
              (review) => review.reviewer.id === user.id,
            );
            const canReview = swap.status === "completed" && !myReview;

            return (
              <article key={swap.id} className="request-card card">
                <div className="request-head">
                  <Avatar name={other.name} src={other.avatar_url} size={44} />
                  <div className="request-identity">
                    <div className="request-name-row">
                      <Link to={`/users/${other.id}`} className="request-name">
                        {other.name}
                      </Link>
                      <span className="direction-pill">
                        {isSender ? "Sent" : "Received"}
                      </span>
                    </div>
                    <p className="request-meta">
                      {other.headline || "Skill swapper"} ·{" "}
                      {formatDate(swap.created_at)}
                    </p>
                  </div>
                  <span className={`status status-${swap.status}`}>
                    {STATUS_LABEL[swap.status]}
                  </span>
                </div>

                <div className="exchange">
                  <div className="exchange-side">
                    <span className="mini-label">You give</span>
                    <SkillTag skill={give} kind="offer" />
                  </div>
                  <span className="exchange-arrow" aria-hidden="true">
                    <Repeat size={16} />
                  </span>
                  <div className="exchange-side">
                    <span className="mini-label">You get</span>
                    <SkillTag skill={get} kind="want" />
                  </div>
                </div>

                {swap.message ? (
                  <p className="request-message">{swap.message}</p>
                ) : null}

                {swap.reviews.length > 0 ? (
                  <div className="mini-reviews">
                    {swap.reviews.map((review) => (
                      <p key={review.id}>
                        <strong>{review.reviewer.name}</strong>
                        <span className="review-rating">
                          {"★".repeat(review.rating)}
                        </span>
                        {review.comment}
                      </p>
                    ))}
                  </div>
                ) : null}

                <div className="request-actions">
                  {swap.status === "pending" && !isSender ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === swap.id}
                        onClick={() => changeStatus(swap, "accepted")}
                      >
                        Accept request
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={busyId === swap.id}
                        onClick={() => changeStatus(swap, "declined")}
                      >
                        Decline
                      </button>
                    </>
                  ) : null}

                  {swap.status === "pending" && isSender ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyId === swap.id}
                      onClick={() => changeStatus(swap, "cancelled")}
                    >
                      Cancel request
                    </button>
                  ) : null}

                  {swap.status === "accepted" ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === swap.id}
                        onClick={() => changeStatus(swap, "completed")}
                      >
                        Mark as completed
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={busyId === swap.id}
                        onClick={() => changeStatus(swap, "cancelled")}
                      >
                        Cancel swap
                      </button>
                    </>
                  ) : null}

                  {canReview ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setReviewFor(swap)}
                    >
                      Leave a review
                    </button>
                  ) : null}

                  {swap.status === "completed" && myReview ? (
                    <span className="reviewed-note">
                      You reviewed this swap
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reviewFor ? (
        <ReviewModal
          swap={reviewFor}
          onClose={() => setReviewFor(null)}
          onReviewed={handleReviewed}
        />
      ) : null}
    </>
  );
}
