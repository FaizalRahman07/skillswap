export type SkillKind = "offer" | "want";
export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";
export type SwapStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "completed";

export interface Skill {
  id: number;
  name: string;
  category: string;
}

export interface SkillCount extends Skill {
  offers_count: number;
  wants_count: number;
}

export interface UserSkill {
  id: number;
  kind: SkillKind;
  level: SkillLevel;
  skill: Skill;
}

export interface MatchInfo {
  mutual: boolean;
  score: number;
  they_offer: Skill[];
  they_want: Skill[];
}

export interface User {
  id: number;
  name: string;
  email: string | null;
  headline: string;
  bio: string;
  location: string;
  avatar_url: string;
  created_at: string;
  offers: UserSkill[];
  wants: UserSkill[];
  avg_rating: number | null;
  review_count: number;
  match: MatchInfo | null;
}

export interface UserSummary {
  id: number;
  name: string;
  headline: string;
  avatar_url: string;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  reviewer: UserSummary;
  reviewee_id: number;
}

export interface Swap {
  id: number;
  status: SwapStatus;
  message: string;
  created_at: string;
  updated_at: string;
  sender: UserSummary;
  receiver: UserSummary;
  offered_skill: Skill;
  requested_skill: Skill;
  reviews: Review[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}
