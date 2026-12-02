import { useState } from "react";

import { useAuth } from "../auth";
import { api } from "../api";
import type { Review, Swap } from "../types";
import Modal from "./Modal";
import { Star } from "./icons";

interface ReviewModalProps {
  swap: Swap;
  onClose: () => void;
  onReviewed: (review: Review) => void;
}

export default function ReviewModal({
  swap,
  onClose,
  onReviewed,
}: ReviewModalProps) {
  const { user } = useAuth();
  const other = user?.id === swap.sender.id ? swap.receiver : swap.sender;
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const review = await api<Review>(`/swaps/${swap.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      });
      onReviewed(review);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={`Review ${other.name}`}
      subtitle="Your feedback helps the next person choose who to swap with."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={submit}
            disabled={busy}
          >
            {busy ? "Saving…" : "Post review"}
          </button>
        </>
      }
    >
      <div className="rating-picker" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={
              star <= (hovered || rating) ? "rating-star active" : "rating-star"
            }
            onMouseEnter={() => setHovered(star)}
            onClick={() => setRating(star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
          >
            <Star size={26} />
          </button>
        ))}
        <span className="rating-value">{rating} / 5</span>
      </div>

      <label className="field">
        <span>Comment (optional)</span>
        <textarea
          className="input"
          rows={4}
          maxLength={1000}
          placeholder="How was the exchange? Were they reliable and helpful?"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>

      {error ? <p className="form-error">{error}</p> : null}
    </Modal>
  );
}
