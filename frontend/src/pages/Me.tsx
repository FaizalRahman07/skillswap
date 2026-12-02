import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../auth";
import Avatar from "../components/Avatar";
import SkillTag from "../components/SkillTag";
import Stars from "../components/Stars";
import { ArrowRight, Plus, Trash } from "../components/icons";
import type {
  SkillCount,
  SkillKind,
  SkillLevel,
  Swap,
  User,
} from "../types";

const LEVELS: SkillLevel[] = ["beginner", "intermediate", "advanced", "expert"];

export default function MePage() {
  const { user, refresh } = useAuth();

  const [form, setForm] = useState({
    name: "",
    headline: "",
    location: "",
    avatar_url: "",
    bio: "",
  });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [catalog, setCatalog] = useState<SkillCount[]>([]);
  const [draft, setDraft] = useState({
    name: "",
    category: "",
    kind: "offer" as SkillKind,
    level: "intermediate" as SkillLevel,
  });
  const [addingSkill, setAddingSkill] = useState(false);
  const [skillErr, setSkillErr] = useState("");
  const [skillMsg, setSkillMsg] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name,
      headline: user.headline,
      location: user.location,
      avatar_url: user.avatar_url,
      bio: user.bio,
    });
  }, [user]);

  useEffect(() => {
    api<SkillCount[]>("/skills")
      .then(setCatalog)
      .catch(() => undefined);
    api<Swap[]>("/swaps?box=incoming&status=pending")
      .then((swaps) => setPending(swaps.length))
      .catch(() => undefined);
  }, []);

  if (!user) return null;

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setProfileErr("");
    setProfileMsg("");
    try {
      await api<User>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      await refresh();
      setProfileMsg("Profile saved.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function addSkill(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setSkillErr("Give the skill a name.");
      return;
    }
    setAddingSkill(true);
    setSkillErr("");
    setSkillMsg("");
    try {
      await api<User>("/users/me/skills", {
        method: "POST",
        body: JSON.stringify(draft),
      });
      await refresh();
      setSkillMsg(
        draft.kind === "offer"
          ? `Added ${draft.name.trim()} to the skills you teach.`
          : `Added ${draft.name.trim()} to your learning list.`,
      );
      setDraft((current) => ({ ...current, name: "", category: "" }));
    } catch (err) {
      setSkillErr(err instanceof Error ? err.message : "Could not add the skill.");
    } finally {
      setAddingSkill(false);
    }
  }

  async function removeSkill(linkId: number) {
    setRemovingId(linkId);
    setSkillErr("");
    try {
      await api<void>(`/users/me/skills/${linkId}`, { method: "DELETE" });
      await refresh();
    } catch (err) {
      setSkillErr(err instanceof Error ? err.message : "Could not remove the skill.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Account</span>
          <h1 className="page-title">My profile</h1>
          <p className="page-subtitle">
            Manage how you appear to other swappers and what you offer.
          </p>
        </div>
        <Link to={`/users/${user.id}`} className="btn btn-secondary">
          View public profile
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="settings-layout">
        <aside className="settings-aside">
          <section className="card identity-card">
            <Avatar name={user.name} src={user.avatar_url} size={76} />
            <h2>{user.name}</h2>
            <p>{user.headline || "Add a headline to stand out."}</p>
            <Stars value={user.avg_rating} count={user.review_count} size={13} />

            <div className="identity-stats">
              <div>
                <strong>{user.offers.length}</strong>
                <span>Teaching</span>
              </div>
              <div>
                <strong>{user.wants.length}</strong>
                <span>Learning</span>
              </div>
              <div>
                <strong>{pending ?? "–"}</strong>
                <span>Pending</span>
              </div>
            </div>

            <Link to="/requests" className="text-link">
              View requests
              <ArrowRight size={14} />
            </Link>
          </section>
        </aside>

        <div className="settings-main stack">
          <section className="card">
            <div className="panel-head">
              <div>
                <h2>Profile details</h2>
                <p>Update the information shown on your public profile.</p>
              </div>
            </div>

            <form onSubmit={saveProfile} className="form">
              <div className="form-grid">
                <label className="field">
                  <span>Name</span>
                  <input
                    className="input"
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Location</span>
                  <input
                    className="input"
                    maxLength={120}
                    placeholder="City, Country"
                    value={form.location}
                    onChange={(event) =>
                      setForm({ ...form, location: event.target.value })
                    }
                  />
                </label>
              </div>

              <label className="field">
                <span>Headline</span>
                <input
                  className="input"
                  maxLength={200}
                  placeholder="One line about you, e.g. Frontend dev trading code for chords"
                  value={form.headline}
                  onChange={(event) =>
                    setForm({ ...form, headline: event.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Avatar image URL (optional)</span>
                <input
                  className="input"
                  maxLength={500}
                  placeholder="https://…"
                  value={form.avatar_url}
                  onChange={(event) =>
                    setForm({ ...form, avatar_url: event.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Bio</span>
                <textarea
                  className="input"
                  rows={4}
                  maxLength={2000}
                  placeholder="What do you do? What are you hoping to learn?"
                  value={form.bio}
                  onChange={(event) => setForm({ ...form, bio: event.target.value })}
                />
              </label>

              {profileErr ? <p className="form-error">{profileErr}</p> : null}
              {profileMsg ? <p className="form-success">{profileMsg}</p> : null}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save profile"}
                </button>
              </div>
            </form>
          </section>

          <section className="card">
            <div className="panel-head">
              <div>
                <h2>Skills</h2>
                <p>What you teach and what you want to learn.</p>
              </div>
            </div>

            <div className="skills-editor">
              <div className="skills-column">
                <h3>
                  <span className="dot dot-offer" />
                  I teach
                  <span className="count-badge">{user.offers.length}</span>
                </h3>
                {user.offers.length === 0 ? (
                  <p className="muted small">
                    Add your first teaching skill below.
                  </p>
                ) : (
                  <div className="skill-edit-list">
                    {user.offers.map((offer) => (
                      <div key={offer.id} className="skill-edit-item">
                        <SkillTag
                          skill={offer.skill}
                          kind="offer"
                          level={offer.level}
                        />
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label={`Remove ${offer.skill.name}`}
                          disabled={removingId === offer.id}
                          onClick={() => removeSkill(offer.id)}
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="skills-column">
                <h3>
                  <span className="dot dot-want" />
                  I want to learn
                  <span className="count-badge">{user.wants.length}</span>
                </h3>
                {user.wants.length === 0 ? (
                  <p className="muted small">
                    Add something you would like to learn below.
                  </p>
                ) : (
                  <div className="skill-edit-list">
                    {user.wants.map((want) => (
                      <div key={want.id} className="skill-edit-item">
                        <SkillTag
                          skill={want.skill}
                          kind="want"
                          level={want.level}
                        />
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label={`Remove ${want.skill.name}`}
                          disabled={removingId === want.id}
                          onClick={() => removeSkill(want.id)}
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="panel-head">
              <div>
                <h2>Add a skill</h2>
                <p>
                  Reuse an existing skill or type a new one to add it to the
                  catalog.
                </p>
              </div>
            </div>

            <form onSubmit={addSkill} className="form">
              <div className="form-grid">
                <label className="field">
                  <span>Skill name</span>
                  <input
                    className="input"
                    list="catalog-skills"
                    maxLength={80}
                    placeholder="e.g. Guitar"
                    value={draft.name}
                    onChange={(event) =>
                      setDraft({ ...draft, name: event.target.value })
                    }
                  />
                  <datalist id="catalog-skills">
                    {catalog.map((item) => (
                      <option key={item.id} value={item.name} />
                    ))}
                  </datalist>
                </label>

                <label className="field">
                  <span>Category (optional)</span>
                  <input
                    className="input"
                    list="catalog-categories"
                    maxLength={80}
                    placeholder="e.g. Music"
                    value={draft.category}
                    onChange={(event) =>
                      setDraft({ ...draft, category: event.target.value })
                    }
                  />
                  <datalist id="catalog-categories">
                    {[...new Set(catalog.map((item) => item.category).filter(Boolean))].map(
                      (category) => (
                        <option key={category} value={category} />
                      ),
                    )}
                  </datalist>
                </label>

                <label className="field">
                  <span>Type</span>
                  <select
                    className="input"
                    value={draft.kind}
                    onChange={(event) =>
                      setDraft({ ...draft, kind: event.target.value as SkillKind })
                    }
                  >
                    <option value="offer">I can teach this</option>
                    <option value="want">I want to learn this</option>
                  </select>
                </label>

                <label className="field">
                  <span>Your level</span>
                  <select
                    className="input"
                    value={draft.level}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        level: event.target.value as SkillLevel,
                      })
                    }
                  >
                    {LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {skillErr ? <p className="form-error">{skillErr}</p> : null}
              {skillMsg ? <p className="form-success">{skillMsg}</p> : null}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={addingSkill}
                >
                  <Plus size={15} />
                  {addingSkill ? "Adding…" : "Add skill"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
