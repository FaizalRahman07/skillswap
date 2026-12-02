import { Star } from "./icons";

interface StarsProps {
  value: number | null;
  count?: number;
  size?: number;
}

export default function Stars({ value, count, size = 14 }: StarsProps) {
  const rating = value ?? 0;
  return (
    <span
      className="stars"
      aria-label={
        value === null ? "No reviews yet" : `Rated ${value} out of 5`
      }
    >
      <span className="star-row">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={star <= Math.round(rating) ? "star filled" : "star"}
          />
        ))}
      </span>
      {value !== null ? (
        <span className="stars-value">
          {value.toFixed(1)}
          {typeof count === "number" ? ` · ${count} review${count === 1 ? "" : "s"}` : ""}
        </span>
      ) : (
        <span className="stars-value muted">New member</span>
      )}
    </span>
  );
}
