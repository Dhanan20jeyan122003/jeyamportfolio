"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SplitWords from "./SplitWords";
import ProjectPreview from "./ProjectVisual";
import { FILTERS, GITHUB_URL, PROJECTS, type ProjectCategory } from "@/lib/portfolioData";

type FilterKey = "all" | ProjectCategory;
const TILT_R = [-1.5, 1.5, -1, 1, -1.5, 1];
const css = (v: Record<string, string | number>) => v as React.CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const countFor = (f: FilterKey) => (f === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.cat === f).length);

const GitHubIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export default function Projects() {
  const gridRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const [filter, setFilter] = useState<FilterKey>("all");

  /* ---------- sliding filter pill ---------- */
  const moveIndicator = useCallback(() => {
    const btn = filtersRef.current?.querySelector<HTMLButtonElement>(".pf-filter.active");
    if (!btn || !indRef.current) return;
    indRef.current.style.width = `${btn.offsetWidth}px`;
    indRef.current.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, []);
  useLayoutEffect(moveIndicator, [filter, moveIndicator]);
  useEffect(() => {
    document.fonts?.ready.then(moveIndicator);
    window.addEventListener("resize", moveIndicator);
    return () => window.removeEventListener("resize", moveIndicator);
  }, [moveIndicator]);

  /* ---------- filtering with a FLIP layout animation (DOM-driven so React never fights the animation) ---------- */
  const applyFilter = async (f: FilterKey) => {
    const grid = gridRef.current;
    if (f === filter || busy.current || !grid) return;
    busy.current = true;
    setFilter(f);
    const fast = reduced();
    const cards = Array.from(grid.children) as HTMLElement[];
    const match = (c: HTMLElement) => c.dataset.cat === "all" || f === "all" || c.dataset.cat === f;
    const leaving = cards.filter((c) => !c.hidden && !match(c));
    const staying = cards.filter((c) => !c.hidden && match(c));
    const entering = cards.filter((c) => c.hidden && match(c));

    await Promise.all(leaving.map((c, i) => c.animate(
      [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.9) translateY(14px) rotate(-2deg)" }],
      { duration: fast ? 1 : 260, delay: i * 30, easing: "ease-in", fill: "forwards" }
    ).finished.catch(() => {})));

    const first = new Map(staying.map((c) => [c, c.getBoundingClientRect()]));
    leaving.forEach((c) => { c.hidden = true; c.getAnimations().forEach((a) => a.cancel()); });
    entering.forEach((c) => { c.hidden = false; c.classList.add("in"); });

    staying.forEach((c) => {
      const a = first.get(c)!, b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: fast ? 1 : 650, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
    entering.forEach((c, i) => c.animate(
      [{ opacity: 0, transform: "translateY(36px) scale(.94)" }, { opacity: 1, transform: "none" }],
      { duration: fast ? 1 : 650, delay: 120 + i * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
    ));
    setTimeout(() => { busy.current = false; }, 350);
  };

  /* ---------- detail modal that grows out of the clicked card ---------- */
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const originRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const openModal = (i: number, el: HTMLElement) => {
    originRef.current = el;
    setClosing(false);
    setOpenIdx(i);
  };

  useLayoutEffect(() => {
    if (openIdx === null) return;
    const panel = panelRef.current, card = originRef.current;
    if (!panel || !card) return;
    document.body.style.overflow = "hidden";
    const r = card.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    panel.animate(
      [
        { transform: `translate(${r.left - pr.left}px,${r.top - pr.top}px) scale(${r.width / pr.width},${r.height / pr.height})`, borderRadius: "26px", opacity: 0.5 },
        { transform: "none", borderRadius: "30px", opacity: 1 },
      ],
      { duration: reduced() ? 1 : 650, easing: "cubic-bezier(.2,.9,.2,1)" }
    );
    panel.querySelector<HTMLButtonElement>(".close")?.focus({ preventScroll: true });
  }, [openIdx]);

  const closeModal = useCallback(() => {
    const panel = panelRef.current, card = originRef.current;
    if (openIdx === null || closing) return;
    const done = () => {
      setOpenIdx(null);
      setClosing(false);
      document.body.style.overflow = "";
      card?.focus({ preventScroll: true });
    };
    if (!panel || !card) return done();
    setClosing(true);
    const r = card.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    panel.animate(
      [{ transform: "none", opacity: 1 }, { transform: `translate(${r.left - pr.left}px,${r.top - pr.top}px) scale(${r.width / pr.width},${r.height / pr.height})`, opacity: 0 }],
      { duration: reduced() ? 1 : 450, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" } // panel unmounts when done, so the fill never lingers
    ).finished.then(done, done);
  }, [openIdx, closing]);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx, closeModal]);

  useEffect(() => () => { document.body.style.overflow = ""; }, []);

  // the modal is portalled to <body>: inside the section it would be trapped under the nav (the section is its own stacking context)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const p = openIdx !== null ? PROJECTS[openIdx] : null;
  let n = 0;

  return (
    <section className="projects" id="work">
      <div className="head" data-reveal>
        <div>
          <span className="pill"><i />selected work</span>
          <h2><SplitWords text="A few things I'm *proud* of." /></h2>
          <p className="sub">From ML models that read heartbeats to full-stack apps people log into — here&apos;s what I&apos;ve been building.</p>
        </div>
        <div className="head-right">
          <div className="counter">
            <span className="num"><span key={filter} className="roll">{pad(countFor(filter))}</span></span>
            <small>projects<br />on display</small>
          </div>
          <div className="filters" ref={filtersRef} role="tablist" aria-label="Filter projects">
            <span className="indicator" ref={indRef} />
            {FILTERS.map((f) => (
              <button key={f.key} className={`pf-filter${filter === f.key ? " active" : ""}`} role="tab" aria-selected={filter === f.key} onClick={() => applyFilter(f.key)}>
                {f.label}<sup>{pad(countFor(f.key))}</sup>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="proj-grid" ref={gridRef}>
        {PROJECTS.map((proj, i) => (
          <article
            key={proj.id}
            className={`card${proj.featured ? " featured" : ""}`}
            data-cat={proj.cat}
            data-reveal
            data-offscreen
            data-tilt={proj.featured ? 4 : 8}
            data-cursor="View"
            tabIndex={0}
            role="button"
            aria-label={`Open details for ${proj.title}`}
            style={css({ "--accent": proj.accent, "--accent-text": proj.accentText ?? proj.accent, "--r": `${TILT_R[i] ?? 0}deg`, "--d": `${(i % 3) * 0.12}s` })}
            onClick={(e) => { if (!(e.target as HTMLElement).closest(".src")) openModal(i, e.currentTarget); }}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); openModal(i, e.currentTarget); }
            }}
          >
            <div className="card-inner" data-tilt-target>
              <ProjectPreview p={proj} index={i} withOpen />
              <div className="body">
                {proj.featured && <span className="featured-badge"><span className="star">✦</span> Featured project</span>}
                <div><h3 className="title">{proj.title}</h3></div>
                <p className="desc">{proj.desc}</p>
                <div className="meta">
                  <div className="chips">{proj.stack.map((s, k) => <span key={s} className="chip" style={css({ "--i": k })}>{s}</span>)}</div>
                  <a className="src" href={proj.repo} target="_blank" rel="noopener noreferrer" aria-label={`View ${proj.title} source on GitHub`}>
                    <GitHubIcon /> Source
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}

        <article className="card lab-card" data-cat="all" data-reveal>
          <div className="card-inner">
            <div>
              <span className="lab-k">{pad(PROJECTS.length)}+ more</span>
              <h3>There&apos;s more in the <span>lab.</span></h3>
              <p>Experiments, half-built ideas and everything in between live on GitHub.</p>
            </div>
            <a className="magnet" data-magnet="0.35" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="Browse all projects on GitHub">
              <svg className="ring-text" viewBox="0 0 132 132" aria-hidden="true">
                <defs><path id="circ" d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" /></defs>
                <text><textPath href="#circ">more on github ✦ more on github ✦ </textPath></text>
              </svg>
              <span className="core">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
              </span>
            </a>
          </div>
        </article>
      </div>

      {/* detail modal */}
      {mounted && createPortal(<div
        className={`modal${p && !closing ? " open" : ""}`}
        style={closing ? { visibility: "visible" } : undefined}
        aria-hidden={!p}
        onClick={(e) => { if ((e.target as HTMLElement).closest("[data-close]")) closeModal(); }}
      >
        <div className="backdrop" data-close />
        {p && openIdx !== null && (
          <div
            className="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="m-title"
            style={css({ "--accent": p.accent, "--accent-text": p.accentText ?? p.accent })}
          >
            <button className="close" data-close aria-label="Close project details">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            <ProjectPreview p={p} index={openIdx} />
            <div className="panel-body">
              <span className="chip" style={css({ "--i": n++, alignSelf: "flex-start" })}>{p.catLabel} · {pad(openIdx + 1)}</span>
              <h3 id="m-title" style={css({ "--i": n++ })}>{p.title}</h3>
              <p className="desc" style={css({ "--i": n++, marginTop: 12 })}>{p.desc}</p>
              <div className="k" style={css({ "--i": n++ })}>Highlights</div>
              <ul className="hl-list" style={css({ "--i": n++ })}>
                {p.highlights.map((h) => (
                  <li key={h}>
                    <i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></i>
                    {h}
                  </li>
                ))}
              </ul>
              <div className="k" style={css({ "--i": n++ })}>Built with</div>
              <div className="chips" style={css({ "--i": n++ })}>{p.stack.map((s, k) => <span key={s} className="chip" style={css({ "--i": k })}>{s}</span>)}</div>
              <div className="actions" style={css({ "--i": n++ })}>
                <a className="btn primary" href={p.repo} target="_blank" rel="noopener noreferrer"><GitHubIcon size={16} /> View source</a>
                <button className="btn ghost" data-close>Back to work</button>
              </div>
            </div>
          </div>
        )}
      </div>, document.body)}
    </section>
  );
}
