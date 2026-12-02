const GRADIENTS = [
  "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  "linear-gradient(135deg, #a78bfa, #6366f1)",
  "linear-gradient(135deg, #22d3ee, #8b5cf6)",
  "linear-gradient(135deg, #f472b6, #8b5cf6)",
  "linear-gradient(135deg, #34d399, #0ea5e9)",
];

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: number;
}

export default function Avatar({ name, src, size = 44 }: AvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <img
        className="avatar"
        src={src}
        alt={name}
        style={{ width: size, height: size }}
      />
    );
  }

  const hash = Array.from(name).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      className="avatar avatar-initials"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: GRADIENTS[hash % GRADIENTS.length],
      }}
    >
      {initials || "?"}
    </span>
  );
}
