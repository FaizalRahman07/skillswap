import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../auth";
import Footer from "../components/Footer";
import HeroSection from "../components/HeroSection";
import LandingNav from "../components/LandingNav";
import { Reveal, Stagger, StaggerItem } from "../components/Reveal";
import SkillExchangeAnimation from "../components/SkillExchangeAnimation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle,
  Code,
  Globe,
  HeartPulse,
  Music,
  Palette,
  Repeat,
  ShieldCheck,
  User,
  Users,
  Zap,
} from "../components/icons";

const STEPS = [
  {
    icon: User,
    title: "Create your profile",
    text: "List the skills you can teach and the ones you want to learn, with your level for each.",
  },
  {
    icon: Repeat,
    title: "Find a mutual match",
    text: "We surface people whose offers line up with your goals. Send a request when it clicks.",
  },
  {
    icon: CheckCircle,
    title: "Exchange and review",
    text: "Agree on the details, meet up, and leave a review once you have both learned something new.",
  },
];

const CATEGORIES = [
  { name: "Programming", text: "Web, mobile and data", icon: Code },
  { name: "Design", text: "Product, brand and UX", icon: Palette },
  { name: "Languages", text: "Conversation and fluency", icon: Globe },
  { name: "Music", text: "Instruments and theory", icon: Music },
  { name: "Business", text: "Strategy and speaking", icon: Briefcase },
  { name: "Wellness", text: "Fitness and mindfulness", icon: HeartPulse },
];

const ABOUT_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Trust built in",
    text: "Two-way reviews after every completed swap keep the community accountable.",
  },
  {
    icon: Zap,
    title: "Zero friction",
    text: "No payments, subscriptions or credits. You trade time and knowledge directly.",
  },
  {
    icon: Users,
    title: "Built around people",
    text: "Match on what you can both give, not just on what you want to take.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const { hash } = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [hash]);

  const startLink = user ? "/dashboard" : "/register";
  const exploreLink = user ? "/explore" : "/#skills";

  return (
    <div className="landing">
      <LandingNav />

      <main>
        <HeroSection startLink={startLink} exploreLink={exploreLink} />

        <section className="value-strip">
          <Reveal className="container value-grid">
            <div className="value-item">
              <span className="value-icon">
                <Users size={18} />
              </span>
              <div>
                <strong>Learn from real people</strong>
                <span>Every exchange is one-to-one.</span>
              </div>
            </div>
            <div className="value-item">
              <span className="value-icon">
                <Repeat size={18} />
              </span>
              <div>
                <strong>Two-way by design</strong>
                <span>You give a skill and gain one.</span>
              </div>
            </div>
            <div className="value-item">
              <span className="value-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <strong>Reputation that matters</strong>
                <span>Reviews after every completed swap.</span>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="section signature-section" id="exchange">
          <div className="container">
            <Reveal className="section-head signature-head">
              <span className="eyebrow">The SkillSwap exchange</span>
              <h2>One trade. Two upgraded humans.</h2>
              <p>
                Watch two skills cross paths. Every meaningful swap is mutual:
                you teach what you know, and leave with something new.
              </p>
            </Reveal>
            <SkillExchangeAnimation />
          </div>
        </section>

        <section id="how-it-works" className="section">
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">How it works</span>
              <h2>Three steps to your next skill</h2>
              <p>
                SkillSwap keeps the exchange simple: show what you know, find
                someone who needs it, and learn in return.
              </p>
            </Reveal>

            <Stagger className="steps-grid">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <StaggerItem key={step.title} className="step-card card">
                    <div className="step-top">
                      <span className="step-icon">
                        <Icon size={20} />
                      </span>
                      <span className="step-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        <section id="skills" className="section section-alt">
          <div className="container">
            <Reveal className="section-head">
              <span className="eyebrow">Explore skills</span>
              <h2>Something for every curiosity</h2>
              <p>
                From code to conversation, there is always someone willing to
                trade what they know.
              </p>
            </Reveal>

            <Stagger className="category-grid">
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <StaggerItem key={category.name} className="category-cell">
                    <Link
                      to={user ? "/explore" : "/register"}
                      className="category-card card"
                    >
                      <span className="category-icon">
                        <Icon size={20} />
                      </span>
                      <strong>{category.name}</strong>
                      <span>{category.text}</span>
                      <ArrowRight size={15} className="category-arrow" />
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container about-grid">
            <Reveal className="about-copy">
              <span className="eyebrow">About SkillSwap</span>
              <h2>Knowledge grows when it is shared.</h2>
              <p>
                SkillSwap is a peer-to-peer learning community. Instead of
                buying courses, you trade the skills you already have for the
                ones you want to build. Everyone arrives with something worth
                teaching.
              </p>
              <Link to={startLink} className="text-link">
                Start your first exchange
                <ArrowRight size={15} />
              </Link>
            </Reveal>

            <Stagger className="about-features">
              {ABOUT_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <StaggerItem key={feature.title} className="about-feature">
                    <span className="about-feature-icon">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.text}</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        <section className="section cta-section">
          <div className="container">
            <Reveal className="cta-band">
              <div>
                <span className="eyebrow">Start today</span>
                <h2>Your next skill is one exchange away.</h2>
                <p>
                  Join a community that trades knowledge instead of money.
                </p>
              </div>
              <div className="cta-actions">
                <Link to={startLink} className="btn btn-primary btn-lg btn-glow">
                  Get Started
                  <ArrowRight size={17} />
                </Link>
                {!user ? (
                  <Link to="/login" className="btn btn-secondary btn-lg">
                    Log in
                  </Link>
                ) : null}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
