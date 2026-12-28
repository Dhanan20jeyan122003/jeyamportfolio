"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { onIntro } from "@/lib/intro";
import { ORB_QA, PROJECTS, ROLES, SKILL_COUNT, EXPERIENCE } from "@/lib/portfolioData";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

function Squiggle() {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M3 13 Q 28 3 52 12 T 101 12 T 150 12 T 197 10" />
    </svg>
  );
}

/** Typewriter that cycles through roles. Isolated so its 12 renders/second don't re-render the hero. */
function TypedRole() {
  const [text, setText] = useState("");
  useEffect(() => {
    let r = 0, c = 0, del = false, t: ReturnType<typeof setTimeout>, alive = true;
    const tick = () => {
      if (!alive) return;
      const word = ROLES[r];
      c += del ? -1 : 1;
      setText(word.slice(0, c));
      let wait = del ? 40 : 85;
      if (!del && c === word.length) { del = true; wait = 1700; }
      else if (del && c === 0) { del = false; r = (r + 1) % ROLES.length; wait = 350; }
      t = setTimeout(tick, wait);
    };
    const stop = onIntro(() => { t = setTimeout(tick, 200); });
    return () => { alive = false; stop(); clearTimeout(t); };
  }, []);
  return <span className="typed">{text}</span>;
}

/** Counts up after the intro; writes textContent directly (no re-renders). */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => onIntro(() => {
    const el = ref.current;
    if (!el) return;
    const t0 = performance.now(), d = 1500;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(to * e)).padStart(2, "0");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), [to]);
  return <span ref={ref}>{String(to).padStart(2, "0")}</span>;
}

/** Speech bubble above the orb that "asks" and "answers" sample questions. */
function OrbBubble() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let n = 0;
    const cycle = () => {
      const hero = ref.current?.closest(".hero");
      if (hero?.classList.contains("is-off") || document.hidden) return;
      setI(n++ % ORB_QA.length);
      setTyping(true);
      setShow(true);
      timers.push(setTimeout(() => setTyping(false), 1100));
      timers.push(setTimeout(() => setShow(false), 5400));
    };
    timers.push(setTimeout(cycle, 2800));
    const iv = setInterval(cycle, 7500);
    return () => { timers.forEach(clearTimeout); clearInterval(iv); };
  }, []);

  const m = ORB_QA[i];
  return (
    <div ref={ref} className={`bubble${show ? " show" : ""}`} aria-live="polite">
      <div className="q">&quot;{m.q}&quot;</div>
      <div>
        {typing
          ? <span className="typing"><i style={css({ "--i": 0 })} /><i style={css({ "--i": 1 })} /><i style={css({ "--i": 2 })} /></span>
          : m.a}
      </div>
    </div>
  );
}

export default function Hero() {
  const setChatOpen = useChatStore((s) => s.setIsOpen);
  const parRef = useRef<HTMLDivElement>(null);

  /* orb parallax: viewport-relative maths, no layout reads per move */
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = parRef.current?.closest(".hero");
    const onMove = (e: PointerEvent) => {
      if (hero?.classList.contains("is-off") || !parRef.current) return;
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      parRef.current.style.transform = `translate3d(${x * 40}px, ${y * 40}px, 0)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const words: [string, string?][] = [["Turning"], ["ambitious", "proud"], ["ideas"], ["into"], ["intelligent", "shimmer"], ["reality."]];

  return (
    <header className="hero" id="top" data-offscreen>
      <div>
        <div className="hero-badge rv" style={css({ "--d": ".05s" })}><span className="star">✦</span> Dhananjeyan M • AI &amp; Software Engineer</div>
        <span className="hi rv" style={css({ "--d": ".15s" })}>Hi, I&apos;m Dhananjeyan — <TypedRole /></span>
        <h1>
          {words.map(([w, cls], k) => (
            <Fragment key={w}>
              <span className="word" style={cls === "proud" ? { overflow: "visible" } : undefined}>
                <span className={cls} style={css({ "--d": `${0.25 + k * 0.07}s` })}>
                  {w}{cls === "proud" && <Squiggle />}
                </span>
              </span>{" "}
            </Fragment>
          ))}
        </h1>
        <p className="lead rv" style={css({ "--d": ".7s" })}>
          ECE graduate building full-stack web apps and AI-powered tools with Java, React.js, Spring Boot and LLMs — Ollama, RAG
          and agents. Quick learner, strong problem-solver, looking for Software Developer and AI Engineer roles.
        </p>
        <div className="hero-ctas rv" style={css({ "--d": ".8s" })}>
          <a href="#work" className="cta-btn coral mag" data-magnet="0.25">
            See the work
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <a href="#contact" className="cta-btn ghost-btn mag say-hi" data-magnet="0.25">
            Say hi
            <span className="hi-ico" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path className="bub" d="M4.5 4h15A2.5 2.5 0 0 1 22 6.5v8.5a2.5 2.5 0 0 1-2.5 2.5H12l-5.5 4v-4h-2A2.5 2.5 0 0 1 2 15V6.5A2.5 2.5 0 0 1 4.5 4z" />
                <circle cx="7.5" cy="10.8" r="1.35" /><circle cx="12" cy="10.8" r="1.35" /><circle cx="16.5" cy="10.8" r="1.35" />
              </svg>
            </span>
          </a>
        </div>
        <div className="stats rv" style={css({ "--d": ".9s" })}>
          <div className="stat"><b><CountUp to={EXPERIENCE.length} /><em>+</em></b><span>roles &amp; internships</span></div>
          <div className="stat"><b><CountUp to={PROJECTS.length} /></b><span>projects on display</span></div>
          <div className="stat"><b><CountUp to={SKILL_COUNT} /><em>+</em></b><span>tools &amp; skills</span></div>
        </div>
      </div>

      <div className="orb-stage rv" style={css({ "--d": ".4s" })}>
        <div className="orb-par" ref={parRef}>
          <div className="orb-ring r2" />
          <div className="orb-ring" />
          <div className="orbit" aria-hidden="true">
            {[["Java", "var(--coral)", -30], ["React", "var(--violet)", 60], ["LLMs", "#9fd400", 150], ["Spring Boot", "#ffb703", 240]].map(([t, c, a]) => (
              <div key={t as string} className="slot" style={css({ "--a": `${a}deg` })}>
                <span className="chip-o"><i style={css({ "--c": c as string })} />{t}</span>
              </div>
            ))}
          </div>
          <div
            className="orb"
            data-cursor="Ask"
            role="button"
            tabIndex={0}
            aria-label="Open the AI assistant and ask about Dhananjeyan"
            onClick={() => setChatOpen(true)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setChatOpen(true))}
          />
        </div>
        <OrbBubble />
        <div className="orb-hint">click the orb — it talks</div>
      </div>
      <a className="scroll-cue" href="#work"><span className="mouse" />scroll</a>
    </header>
  );
}
