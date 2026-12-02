import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../auth";
import type { Swap } from "../types";
import Avatar from "./Avatar";
import Logo from "./Logo";
import {
  ChevronDown,
  Compass,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from "./icons";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/requests", label: "Requests", icon: Inbox },
  { to: "/me", label: "Profile", icon: User },
];

export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(0);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    api<Swap[]>("/swaps?box=incoming&status=pending")
      .then((swaps) => {
        if (!cancelled) setPending(swaps.length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    setUserOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="app-header">
      <div className="container app-header-inner">
        <Logo to="/dashboard" />

        <nav className="app-nav" aria-label="Primary">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `app-nav-link${isActive ? " active" : ""}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.to === "/requests" && pending > 0 ? (
                  <span className="nav-count">{pending}</span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="app-header-actions">
          <Link to="/explore" className="btn btn-primary btn-sm header-cta">
            <Search size={15} />
            Find a swap
          </Link>

          <div className="user-menu" ref={menuRef}>
            <button
              type="button"
              className="user-trigger"
              onClick={() => setUserOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={userOpen}
            >
              <Avatar name={user.name} src={user.avatar_url} size={32} />
              <span className="user-trigger-name">{user.name.split(" ")[0]}</span>
              <ChevronDown size={15} />
            </button>

            <AnimatePresence initial={false}>
              {userOpen ? (
                <motion.div
                  className="user-dropdown"
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.99 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="user-dropdown-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/me" role="menuitem">
                    <User size={16} />
                    My profile
                  </Link>
                  <Link to="/requests" role="menuitem">
                    <Inbox size={16} />
                    Requests
                    {pending > 0 ? <span className="count-pill">{pending}</span> : null}
                  </Link>
                  <button type="button" role="menuitem" onClick={handleLogout}>
                    <LogOut size={16} />
                    Log out
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <button
            type="button"
            className="nav-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            className="app-mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              {NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `app-mobile-link${isActive ? " active" : ""}`
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                    {item.to === "/requests" && pending > 0 ? (
                      <span className="count-pill">{pending}</span>
                    ) : null}
                  </NavLink>
                );
              })}
            </nav>
            <button
              type="button"
              className="app-mobile-link logout"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Log out
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
