import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Check,
  Code2,
  Compass,
  Globe2,
  Palette,
  Sparkles,
  Video,
} from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";

import Avatar from "./Avatar";
import Magnetic from "./Magnetic";
import TiltCard from "./TiltCard";

interface HeroSectionProps {
  startLink: string;
  exploreLink: string;
}

const ROLES = [
  {
    label: "Python Developer",
    person: "Noah Kim",
    icon: Code2,
    tags: ["Python", "APIs"],
    position: "role-python",
    float: { y: [-7, 7, -7], rotate: [-2.2, 0.5, -2.2], duration: 7.2, delay: 0 },
  },
  {
    label: "UI/UX Designer",
    person: "Maya Chen",
    icon: Palette,
    tags: ["Figma", "UX"],
    position: "role-ui",
    float: { y: [5, -8, 5], rotate: [2, -1.5, 2], duration: 8.4, delay: 0.8 },
  },
  {
    label: "Data Analyst",
    person: "Priya Nair",
    icon: BarChart3,
    tags: ["SQL", "Tableau"],
    position: "role-data",
    float: { y: [-5, 9, -5], rotate: [1.5, -2, 1.5], duration: 9.1, delay: 1.4 },
  },
  {
    label: "Video Editor",
    person: "Leo Martins",
    icon: Video,
    tags: ["Premiere", "Motion"],
    position: "role-video",
    float: { y: [8, -6, 8], rotate: [-1.5, 2, -1.5], duration: 7.8, delay: 0.4 },
  },
  {
    label: "Web Developer",
    person: "Tom Becker",
    icon: Globe2,
    tags: ["React", "CSS"],
    position: "role-web",
    float: { y: [6, -7, 6], rotate: [1, -1, 1], duration: 8.8, delay: 1.9 },
  },
];

const headingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.075, delayChildren: 0.12 } },
};

const wordVariants: Variants = {
  hidden: { opacity: 0, y: "0.55em", rotateX: -45 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

function AnimatedLine({
  words,
  gradient = false,
}: {
  words: string[];
  gradient?: boolean;
}) {
  return (
    <span className="hero-heading-line">
      {words.map((word) => (
        <motion.span
          key={word}
          className={`hero-word${gradient ? " gradient-text" : ""}`}
          variants={wordVariants}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

export default function HeroSection({ startLink, exploreLink }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.4]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, { stiffness: 55, damping: 16, mass: 0.6 });
  const pointerY = useSpring(rawY, { stiffness: 55, damping: 16, mass: 0.6 });
  const stageX = useTransform(pointerX, [-0.5, 0.5], [-18, 18]);
  const stageY = useTransform(pointerY, [-0.5, 0.5], [-14, 14]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set((event.clientX - rect.left) / rect.width - 0.5);
    rawY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetPointer() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <section className="hero hero-v2" ref={sectionRef}>
      <div className="hero-ambient-line hero-ambient-line-a" aria-hidden="true" />
      <div className="hero-ambient-line hero-ambient-line-b" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.span
            className="badge"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            <Sparkles size={13} />
            A community built on shared knowledge
          </motion.span>

          <motion.h1
            variants={headingVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            aria-label="Exchange Skills. Grow Together."
          >
            <AnimatedLine words={["Exchange", "Skills."]} />
            <AnimatedLine words={["Grow", "Together."]} gradient />
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            variants={fadeVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            transition={{ delay: 0.42 }}
          >
            Connect with people, share your expertise, and learn something new
            through meaningful skill exchanges.
          </motion.p>

          <motion.div
            className="hero-actions"
            variants={fadeVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            transition={{ delay: 0.54 }}
          >
            <Magnetic>
              <Link
                to={startLink}
                className="btn btn-primary btn-lg btn-glow"
                data-cursor="magnetic"
              >
                Get Started
                <ArrowRight size={17} />
              </Link>
            </Magnetic>
            <Magnetic strength={0.16}>
              <Link to={exploreLink} className="btn btn-secondary btn-lg">
                <Compass size={17} />
                Explore Skills
              </Link>
            </Magnetic>
          </motion.div>

          <motion.ul
            className="hero-points"
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.08, delayChildren: 0.68 } },
            }}
          >
            {["Free to join", "Mutual matching", "Community reviewed"].map(
              (point) => (
                <motion.li key={point} variants={fadeVariants}>
                  <Check size={14} /> {point}
                </motion.li>
              ),
            )}
          </motion.ul>
        </div>

        <motion.div
          className="hero-stage-wrap"
          style={reduce ? undefined : { y: scrollY, opacity: scrollOpacity }}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
          aria-hidden="true"
        >
          <div className="hero-stage-glow" />
          <motion.div
            className="hero-stage"
            style={reduce ? undefined : { x: stageX, y: stageY }}
          >
            <svg
              className="hero-connections"
              viewBox="0 0 620 560"
              fill="none"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="heroLineA" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#8B5CF6" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#A78BFA" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="heroCoreGlow">
                  <stop stopColor="#8B5CF6" stopOpacity="0.5" />
                  <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="310" cy="284" r="150" fill="url(#heroCoreGlow)" opacity="0.28" />
              <path
                className="hero-line hero-line-a"
                d="M310 280 C 254 226, 220 178, 146 128"
                stroke="url(#heroLineA)"
                strokeWidth="1.2"
              />
              <path
                className="hero-line hero-line-b"
                d="M310 280 C 370 218, 414 162, 486 112"
                stroke="url(#heroLineA)"
                strokeWidth="1.2"
              />
              <path
                className="hero-line hero-line-c"
                d="M310 280 C 240 300, 184 340, 126 386"
                stroke="url(#heroLineA)"
                strokeWidth="1.2"
              />
              <path
                className="hero-line hero-line-d"
                d="M310 280 C 386 302, 436 342, 500 382"
                stroke="url(#heroLineA)"
                strokeWidth="1.2"
              />
              <path
                className="hero-line hero-line-e"
                d="M310 280 C 310 344, 310 402, 310 470"
                stroke="url(#heroLineA)"
                strokeWidth="1.2"
              />
            </svg>

            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <motion.div
                  key={role.label}
                  className={`role-float ${role.position}`}
                  animate={
                    reduce
                      ? undefined
                      : {
                          y: role.float.y,
                          rotate: role.float.rotate,
                        }
                  }
                  transition={{
                    duration: role.float.duration,
                    delay: role.float.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <TiltCard className="role-card" maxTilt={11} reveal={false}>
                    <div className="role-card-head">
                      <span className="role-icon">
                        <Icon size={17} />
                      </span>
                      <span className="role-live">
                        <span />
                        open
                      </span>
                    </div>
                    <strong className="role-title">{role.label}</strong>
                    <span className="role-person">{role.person}</span>
                    <div className="role-tags">
                      {role.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}

            <motion.div
              className="exchange-core"
              animate={
                reduce
                  ? undefined
                  : {
                      boxShadow: [
                        "0 0 60px rgba(139,92,246,0.18)",
                        "0 0 100px rgba(139,92,246,0.34)",
                        "0 0 60px rgba(139,92,246,0.18)",
                      ],
                    }
              }
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="core-ring core-ring-a" />
              <span className="core-ring core-ring-b" />
              <span className="core-orbit core-orbit-a">
                <Code2 size={13} />
              </span>
              <span className="core-orbit core-orbit-b">
                <Palette size={13} />
              </span>
              <div className="core-avatars">
                <Avatar name="Aisha Rahman" size={42} />
                <Avatar name="Marco Silva" size={42} />
              </div>
              <span className="core-swap">
                <ArrowLeftRight size={17} />
              </span>
              <span className="core-label">mutual match</span>
              <span className="core-chip core-chip-a">Python</span>
              <span className="core-chip core-chip-b">UI Design</span>
            </motion.div>

            <motion.span
              className="hero-avatar-float hero-avatar-a"
              animate={reduce ? undefined : { y: [-5, 6, -5] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Avatar name="Lena Fischer" size={34} />
              <span>Lena</span>
            </motion.span>
            <motion.span
              className="hero-avatar-float hero-avatar-b"
              animate={reduce ? undefined : { y: [6, -6, 6] }}
              transition={{
                duration: 6.4,
                delay: 0.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Avatar name="Tom Becker" size={34} />
              <span>Tom</span>
            </motion.span>
          </motion.div>

          <motion.div
            className="hero-scroll-cue"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.6 }}
          >
            <span />
            scroll to explore
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
