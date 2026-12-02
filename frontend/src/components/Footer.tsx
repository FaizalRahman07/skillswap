import { Link } from "react-router-dom";

import { useAuth } from "../auth";
import Logo from "./Logo";

const year = new Date().getFullYear();

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>
            A community where knowledge is the currency. Teach what you know,
            learn what you don't.
          </p>
        </div>

        <div className="footer-col">
          <h3>Product</h3>
          <Link to={user ? "/explore" : "/#skills"}>Explore skills</Link>
          <Link to={user ? "/dashboard" : "/login"}>Dashboard</Link>
          <Link to={user ? "/requests" : "/login"}>Exchanges</Link>
          <Link to="/#how-it-works">How it works</Link>
        </div>

        <div className="footer-col">
          <h3>Community</h3>
          <Link to="/#about">About</Link>
          <Link to="/register">Join SkillSwap</Link>
          <Link to="/#skills">Skill categories</Link>
        </div>

        <div className="footer-col">
          <h3>Account</h3>
          {user ? (
            <>
              <Link to="/me">My profile</Link>
              <Link to="/requests">My requests</Link>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Create account</Link>
            </>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} SkillSwap. Trade skills, not money.</span>
        <span className="footer-note">Built for lifelong learners.</span>
      </div>
    </footer>
  );
}
