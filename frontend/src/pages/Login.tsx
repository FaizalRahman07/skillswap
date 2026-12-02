import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../auth";
import Avatar from "../components/Avatar";
import Logo from "../components/Logo";
import {
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "../components/icons";

type FieldErrors = { email?: string; password?: string };

const DEMO_ACCOUNTS = [
  ["aisha@example.com", "Aisha"],
  ["marco@example.com", "Marco"],
  ["priya@example.com", "Priya"],
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  const redirectTo = state?.from ?? "/dashboard";

  const [email, setEmail] = useState("aisha@example.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  function validate() {
    const next: FieldErrors = {};
    const value = email.trim();
    if (!value) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      next.email = "Enter a valid email address.";
    }
    if (!password) next.password = "Password is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-marketing">
        <div className="auth-marketing-inner">
          <Logo />

          <div className="auth-copy">
            <span className="eyebrow">Skill exchange, reimagined</span>
            <h1>
              Learn something new.
              <br />
              Teach something you love.
            </h1>
            <p>
              Join a community where knowledge is the currency. Trade the skills
              you already have for the ones you want to build.
            </p>
            <ul className="auth-points">
              <li>
                <CheckCircle size={17} />
                Mutual matches based on what you give and want
              </li>
              <li>
                <CheckCircle size={17} />
                No money — just time and expertise
              </li>
              <li>
                <CheckCircle size={17} />
                Reviews from real, completed exchanges
              </li>
            </ul>
          </div>

          <blockquote className="auth-quote">
            <p>
              “I traded two Figma sessions for a month of Python lessons. Best
              trade I have made.”
            </p>
            <footer>
              <Avatar name="Priya Nair" size={34} />
              <div>
                <strong>Priya Nair</strong>
                <span>Product Designer</span>
              </div>
            </footer>
          </blockquote>
        </div>
      </aside>

      <main className="auth-panel-wrap">
        <div className="auth-form-panel">
          <div className="auth-mobile-logo">
            <Logo />
          </div>

          <div className="auth-heading">
            <span className="eyebrow">Welcome back</span>
            <h2>Log in to SkillSwap</h2>
            <p>Continue your exchanges and pick up where you left off.</p>
          </div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Email</span>
              <div className={`input-wrap${errors.email ? " invalid" : ""}`}>
                <Mail size={17} className="input-icon" />
                <input
                  className="input has-icon"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              {errors.email ? (
                <span className="field-error">{errors.email}</span>
              ) : null}
            </label>

            <label className="field">
              <span>Password</span>
              <div className={`input-wrap${errors.password ? " invalid" : ""}`}>
                <Lock size={17} className="input-icon" />
                <input
                  className="input has-icon has-action"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password ? (
                <span className="field-error">{errors.password}</span>
              ) : null}
            </label>

            {formError ? <div className="alert alert-error">{formError}</div> : null}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={busy}
            >
              {busy ? "Logging in…" : "Log in"}
              {!busy ? <ArrowRight size={16} /> : null}
            </button>
          </form>

          <div className="demo-box">
            <span className="demo-label">
              Try a demo account — password <code>password123</code>
            </span>
            <div className="demo-row">
              {DEMO_ACCOUNTS.map(([demoEmail, name]) => (
                <button
                  key={demoEmail}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setEmail(demoEmail);
                    setPassword("password123");
                    setErrors({});
                    setFormError("");
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <p className="auth-switch">
            New to SkillSwap? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
