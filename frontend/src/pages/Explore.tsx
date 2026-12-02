import { useEffect, useState } from "react";

import { api } from "../api";
import RequestSwapModal from "../components/RequestSwapModal";
import UserCard from "../components/UserCard";
import { Compass, Search, Target, Users, X } from "../components/icons";
import type { SkillCount, Swap, User } from "../types";

export default function ExplorePage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [catalog, setCatalog] = useState<SkillCount[]>([]);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [category, setCategory] = useState("All");
  const [mutualOnly, setMutualOnly] = useState(false);
  const [target, setTarget] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api<SkillCount[]>("/skills")
      .then(setCatalog)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setError("");

    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (skill.trim()) params.set("skill", skill.trim());
      if (mutualOnly) params.set("mutual", "true");

      api<User[]>(`/users?${params.toString()}`)
        .then((data) => {
          if (!cancelled) setUsers(data);
        })
        .catch((err) => {
          if (cancelled) return;
          setUsers([]);
          setError(err instanceof Error ? err.message : "Could not load people.");
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [q, skill, mutualOnly]);

  function handleCreated(swap: Swap) {
    setNotice(
      `Request sent for ${swap.requested_skill.name}. You offered ${swap.offered_skill.name}.`,
    );
    window.setTimeout(() => setNotice(""), 6000);
  }

  const categories = Array.from(
    new Set(catalog.map((item) => item.category).filter(Boolean)),
  ).sort();

  const visible = (users ?? []).filter((person) => {
    if (category === "All") return true;
    return [...person.offers, ...person.wants].some(
      (link) => link.skill.category === category,
    );
  });

  const hasFilters =
    q.trim() !== "" || skill.trim() !== "" || mutualOnly || category !== "All";

  function resetFilters() {
    setQ("");
    setSkill("");
    setCategory("All");
    setMutualOnly(false);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Explore</span>
          <h1 className="page-title">Find your next exchange</h1>
          <p className="page-subtitle">
            Browse people, see what they teach, and propose a skill trade.
          </p>
        </div>
        <div className="head-meta">
          <Users size={15} />
          {visible.length} {visible.length === 1 ? "person" : "people"}
        </div>
      </div>

      {notice ? <div className="alert alert-success">{notice}</div> : null}
      {error ? <div className="alert alert-error">{error}</div> : null}

      <section className="explore-toolbar card">
        <div className="explore-search-row">
          <div className="input-wrap">
            <Search size={17} className="input-icon" />
            <input
              className="input has-icon"
              type="search"
              placeholder="Search by name, headline or bio…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              aria-label="Search people"
            />
          </div>

          <div className="input-wrap">
            <Target size={17} className="input-icon" />
            <input
              className="input has-icon"
              list="explore-skills"
              placeholder="Filter by a specific skill"
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
              aria-label="Filter by skill"
            />
            <datalist id="explore-skills">
              {catalog.map((item) => (
                <option key={item.id} value={item.name} />
              ))}
            </datalist>
          </div>

          <label className="switch">
            <input
              type="checkbox"
              checked={mutualOnly}
              onChange={(event) => setMutualOnly(event.target.checked)}
            />
            <span className="switch-track">
              <span className="switch-thumb" />
            </span>
            <span className="switch-label">Mutual matches only</span>
          </label>
        </div>

        <div className="category-row">
          <button
            type="button"
            className={`chip${category === "All" ? " chip-active" : ""}`}
            onClick={() => setCategory("All")}
          >
            All skills
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${category === item ? " chip-active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {hasFilters ? (
        <div className="results-bar">
          <span>
            Showing <strong>{visible.length}</strong>{" "}
            {visible.length === 1 ? "result" : "results"}
          </span>
          <button type="button" className="clear-filters" onClick={resetFilters}>
            <X size={14} />
            Clear filters
          </button>
        </div>
      ) : null}

      {users === null ? (
        <div className="user-grid">
          {[0, 1, 2].map((key) => (
            <div key={key} className="card skeleton-card" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <Compass size={22} />
          </span>
          <h3>No swappers match those filters</h3>
          <p>
            Try a broader search or clear the filters to see everyone in the
            community.
          </p>
          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="user-grid">
          {visible.map((person, index) => (
            <UserCard
              key={person.id}
              user={person}
              onRequest={setTarget}
              index={index}
            />
          ))}
        </div>
      )}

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
