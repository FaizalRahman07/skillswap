import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../auth";
import Logo from "../components/Logo";
import {
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "../components/icons";

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  function validate() {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your name.";
    if (!email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      next.password = "Use at least 8 characters.";
    }
    if (!confirm) {
      next.confirm = "Please confirm your password.";
    } else if (confirm !== password) {
      next.confirm = "Passwords do not match.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setBusy(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not create the account.",
      );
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
            <span className="eyebrow">Join the community</span>
            <h1>
              Your skills are
              <br />
              worth exchanging.
            </h1>
            <p>
              Create a profile, list what you teach and what you want to learn,
              and start meeting people who value the same things.
            </p>
            <ul className="auth-points">
              <li>
                <CheckCircle size={17} />
                Match with people whose needs fit your skills
              </li>
              <li>
                <CheckCircle size={17} />
                Build a reputation through real exchanges
              </li>
              <li>
                <CheckCircle size={17} />
                Free to join, always
              </li>
            </ul>
          </div>

          <div className="auth-steps">
            <div className="auth-step">
              <span>01</span>
              <div>
                <strong>Create your profile</strong>
                <p>Add the skills you can teach and want to learn.</p>
              </div>
            </div>
            <div className="auth-step">
              <span>02</span>
              <div>
                <strong>Find a mutual match</strong>
                <p>We show people whose goals line up with yours.</p>
              </div>
            </div>
            <div className="auth-step">
              <span>03</span>
              <div>
                <strong>Swap and review</strong>
                <p>Meet, learn together, and leave a review.</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-panel-wrap">
        <div className="auth-form-panel">
          <div className="auth-mobile-logo">
            <Logo />
          </div>

          <div className="auth-heading">
            <span className="eyebrow">Get started</span>
            <h2>Create your account</h2>
            <p>Join SkillSwap and set up your first exchange.</p>
          </div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Name</span>
              <div className={`input-wrap${errors.name ? " invalid" : ""}`}>
                <User size={17} className="input-icon" />
                <input
                  className="input has-icon"
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              {errors.name ? (
                <span className="field-error">{errors.name}</span>
              ) : null}
            </label>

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
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  maxLength={72}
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
              ) : (
                <span className="field-hint">Use at least 8 characters.</span>
              )}
            </label>

            <label className="field">
              <span>Confirm password</span>
              <div className={`input-wrap${errors.confirm ? " invalid" : ""}`}>
                <Lock size={17} className="input-icon" />
                <input
                  className="input has-icon has-action"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  maxLength={72}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowConfirm((value) => !value)}
                  aria-label={
                    showConfirm ? "Hide password confirmation" : "Show password confirmation"
                  }
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirm ? (
                <span className="field-error">{errors.confirm}</span>
              ) : null}
            </label>

            {formError ? <div className="alert alert-error">{formError}</div> : null}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={busy}
            >
              {busy ? "Creating account…" : "Create account"}
              {!busy ? <ArrowRight size={16} /> : null}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
