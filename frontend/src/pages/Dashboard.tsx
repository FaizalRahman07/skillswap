import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../auth";
import AnimatedCounter from "../components/AnimatedCounter";
import Avatar from "../components/Avatar";
import ExchangeInsights from "../components/ExchangeInsights";
import RequestSwapModal from "../components/RequestSwapModal";
import SkillTag from "../components/SkillTag";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Inbox,
  Layers,
  Repeat,
  Search,
  Sparkles,
  Target,
} from "../components/icons";
import type { Swap, SwapStatus, User } from "../types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState<Swap[] | null>(null);
  const [matches, setMatches] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [target, setTarget] = useState<User | null>(null);

  async function loadDashboard() {
    try {
      const [mySwaps, mutual] = await Promise.all([
        api<Swap[]>("/swaps?box=all"),
        api<User[]>("/users?mutual=true"),
      ]);
      setSwaps(mySwaps);
      setMatches(mutual);
    } catch (err) {
      setSwaps([]);
      setError(err instanceof Error ? err.message : "Could not load your dashboard.");
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!user) return null;

  const pending = (swaps ?? []).filter((swap) => swap.status === "pending");
  const active = (swaps ?? []).filter((swap) => swap.status === "accepted");
  const completed = (swaps ?? []).filter((swap) => swap.status === "completed");

  const STATS = [
    {
      label: "My skills",
      value: user.offers.length,
      hint: "You can teach",
      icon: Layers,
      to: "/me",
    },
    {
      label: "Skills I want to learn",
      value: user.wants.length,
      hint: "Your goals",
      icon: Target,
      to: "/me",
    },
    {
      label: "Active exchanges",
      value: active.length,
      hint: "In progress",
      icon: Clock,
      to: "/requests",
    },
    {
      label: "Pending requests",
      value: pending.length,
      hint: "Awaiting a reply",
      icon: Inbox,
      to: "/requests",
    },
    {
      label: "Completed exchanges",
      value: completed.length,
      hint: "Skills exchanged",
      icon: CheckCircle,
      to: "/requests",
    },
  ];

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

  function handleCreated(swap: Swap) {
    setNotice(
      `Request sent to ${swap.receiver.name.split(" ")[0]} for ${swap.requested_skill.name}.`,
    );
    setTarget(null);
    loadDashboard();
  }

  const needsSetup = user.offers.length === 0 || user.wants.length === 0;

  return (
    <>
      <div className="page-head dashboard-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1 className="page-title">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="page-subtitle">
            Here is what is happening with your skill exchanges.
          </p>
        </div>
        <Link to="/explore" className="btn btn-primary">
          <Search size={16} />
          Find a swap
        </Link>
      </div>

      <AnimatePresence initial={false}>
        {error ? (
          <motion.div
            key="error"
            className="alert alert-error"
            role="alert"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {error}
          </motion.div>
        ) : null}
        {notice ? (
          <motion.div
            key="notice"
            className="alert alert-success"
            role="status"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {notice}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {needsSetup ? (
        <section className="onboarding card">
          <span className="onboarding-icon">
            <Sparkles size={20} />
          </span>
          <div className="onboarding-copy">
            <h2>Complete your profile to start swapping</h2>
            <p>
              List at least one skill you can teach and one you want to learn.
              Mutual matches appear as soon as both sides are filled in.
            </p>
          </div>
          <Link to="/me" className="btn btn-primary">
            Add your skills
            <ArrowRight size={15} />
          </Link>
        </section>
      ) : null}

      <div className="stat-grid">
        {STATS.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="stat-card card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.55,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
            >
              <Link to={stat.to} className="stat-card-link">
                <span className="stat-icon">
                  <Icon size={18} />
                </span>
                <span className="stat-number">
                  <AnimatedCounter value={stat.value} />
                </span>
                <span className="stat-label">{stat.label}</span>
                <span className="stat-hint">{stat.hint}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="card panel">
          <div className="panel-head">
            <div>
              <h2>Active exchanges</h2>
              <p>Swaps you have both agreed to.</p>
            </div>
            <Link to="/requests" className="panel-link">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>

          {swaps === null ? (
            <div className="skeleton-list">
              <span className="skeleton-row" />
              <span className="skeleton-row" />
            </div>
          ) : active.length === 0 ? (
            <div className="empty-state compact">
              <span className="empty-icon">
                <Repeat size={20} />
              </span>
              <h3>No active exchanges yet</h3>
              <p>
                Accept a pending request or propose a swap to get started.
              </p>
              <Link to="/explore" className="btn btn-secondary btn-sm">
                Browse swappers
              </Link>
            </div>
          ) : (
            <div className="swap-list">
              {active.slice(0, 4).map((swap) => {
                const isSender = swap.sender.id === user.id;
                const other = isSender ? swap.receiver : swap.sender;
                const give = isSender ? swap.offered_skill : swap.requested_skill;
                const get = isSender ? swap.requested_skill : swap.offered_skill;
                return (
                  <div key={swap.id} className="mini-swap">
                    <Avatar name={other.name} src={other.avatar_url} size={38} />
                    <div className="mini-swap-info">
                      <Link to={`/users/${other.id}`} className="mini-swap-name">
                        {other.name}
                      </Link>
                      <span className="mini-swap-skills">
                        <SkillTag skill={give} kind="offer" />
                        <Repeat size={12} className="muted" />
                        <SkillTag skill={get} kind="want" />
                      </span>
                    </div>
                    <span className="status status-accepted">Active</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card panel">
          <div className="panel-head">
            <div>
              <h2>Pending requests</h2>
              <p>Waiting for a response.</p>
            </div>
            <Link to="/requests" className="panel-link">
              Manage
              <ArrowRight size={14} />
            </Link>
          </div>

          {swaps === null ? (
            <div className="skeleton-list">
              <span className="skeleton-row" />
            </div>
          ) : pending.length === 0 ? (
            <div className="empty-state compact">
              <span className="empty-icon">
                <Inbox size={20} />
              </span>
              <h3>No pending requests</h3>
              <p>New requests will appear here for you to accept or decline.</p>
            </div>
          ) : (
            <div className="swap-list">
              {pending.slice(0, 4).map((swap) => {
                const isSender = swap.sender.id === user.id;
                const other = isSender ? swap.receiver : swap.sender;
                return (
                  <div key={swap.id} className="mini-swap">
                    <Avatar name={other.name} src={other.avatar_url} size={38} />
                    <div className="mini-swap-info">
                      <Link to={`/users/${other.id}`} className="mini-swap-name">
                        {other.name}
                      </Link>
                      <span className="mini-swap-meta">
                        {isSender ? "Sent request" : "Incoming request"} ·{" "}
                        {swap.offered_skill.name} ↔ {swap.requested_skill.name}
                      </span>
                    </div>
                    {!isSender ? (
                      <span className="mini-swap-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-xs"
                          disabled={busyId === swap.id}
                          onClick={() => changeStatus(swap, "accepted")}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          disabled={busyId === swap.id}
                          onClick={() => changeStatus(swap, "declined")}
                        >
                          Decline
                        </button>
                      </span>
                    ) : (
                      <span className="status status-pending">Pending</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ExchangeInsights swaps={swaps ?? []} user={user} />

      <section className="section-block">
        <div className="panel-head">
          <div>
            <h2>Recommended for you</h2>
            <p>People whose skills line up with yours.</p>
          </div>
          <Link to="/explore" className="panel-link">
            Browse all
            <ArrowRight size={14} />
          </Link>
        </div>

        {matches.length === 0 ? (
          <div className="card empty-state compact">
            <span className="empty-icon">
              <Sparkles size={20} />
            </span>
            <h3>No mutual matches yet</h3>
            <p>Add a few more skills to your profile and check back.</p>
            <Link to="/me" className="btn btn-secondary btn-sm">
              Update my skills
            </Link>
          </div>
        ) : (
          <div className="match-grid">
            {matches.slice(0, 3).map((match, index) => (
              <motion.article
                key={match.id}
                className="match-card card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -3 }}
              >
                <div className="match-card-top">
                  <Avatar name={match.name} src={match.avatar_url} size={42} />
                  <div>
                    <Link to={`/users/${match.id}`} className="match-card-name">
                      {match.name}
                    </Link>
                    <p>{match.headline || "Skill swapper"}</p>
                  </div>
                </div>

                <div className="match-card-body">
                  <span className="mini-label">They teach</span>
                  <div className="tag-row">
                    {(match.match?.they_offer.length
                      ? match.match.they_offer
                      : match.offers.map((offer) => offer.skill)
                    )
                      .slice(0, 2)
                      .map((skill) => (
                        <SkillTag key={skill.id} skill={skill} kind="offer" />
                      ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-block"
                  onClick={() => setTarget(match)}
                >
                  Request exchange
                  <ArrowRight size={14} />
                </button>
              </motion.article>
            ))}
          </div>
        )}
      </section>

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
