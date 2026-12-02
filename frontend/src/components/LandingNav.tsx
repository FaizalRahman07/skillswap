import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../auth";
import Logo from "./Logo";
import { ArrowRight, Menu, X } from "./icons";

export default function LandingNav() {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Home" },
    { to: user ? "/explore" : "/#skills", label: "Explore Skills" },
    { to: "/#how-it-works", label: "How It Works" },
    { to: "/#about", label: "About" },
  ];

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="site-nav">
      <div className="container nav-row">
        <Logo />

        <nav className="nav-primary" aria-label="Main">
          {links.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-auth">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Go to dashboard
              <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            className="nav-mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              {links.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + index * 0.04 }}
                >
                  <Link to={link.to}>{link.label}</Link>
                </motion.div>
              ))}
            </nav>
            <div className="nav-mobile-auth">
              {user ? (
                <Link to="/dashboard" className="btn btn-primary btn-block">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary btn-block">
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-block">
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
