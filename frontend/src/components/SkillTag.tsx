import type { Skill } from "../types";

interface SkillTagProps {
  skill: Skill | string;
  kind?: "offer" | "want" | "neutral";
  level?: string;
}

export default function SkillTag({ skill, kind = "neutral", level }: SkillTagProps) {
  const name = typeof skill === "string" ? skill : skill.name;
  return (
    <span className={`tag tag-${kind}`} title={level ? `Level: ${level}` : undefined}>
      {name}
      {level ? <span className="tag-level">{level}</span> : null}
    </span>
  );
}
