"use client";

import { useEffect, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/lib/portfolioData";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
const NAME = "Dhananjeyan".split("");

/** Sticky glass nav with a scroll-spy pill (driven by SiteEffects) and a full-screen mobile menu. */
export default function Nav() {
  const setChatOpen = useChatStore((s) => s.setIsOpen);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const mq = window.matchMedia("(min-width: 761px)");
    const onWide = (e: MediaQueryListEvent) => e.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener?.("change", onWide);
    return () => { window.removeEventListener("keydown", onKey); mq.removeEventListener?.("change", onWide); };
  }, [menuOpen]);

  return (
    <>
      <nav className="nav" id="nav" aria-label="Main navigation">
        <a className="logo" href="#top" aria-label="Dhananjeyan M - Home">
          {NAME.map((ch, i) => <span key={i} className="ch" style={{ "--i": i } as React.CSSProperties}>{ch}</span>)}
          <span className="dot">.</span>
        </a>
        <ul className="links" id="links">
          <li className="ind" id="navInd" aria-hidden="true" />
          {LINKS.map((l) => (
            <li key={l.id}><a href={`#${l.id}`} data-sec={l.id} aria-label={`${l.label} — Dhananjeyan M`}>{l.label}</a></li>
          ))}
        </ul>
        <div className="nav-actions">
          <button className="ask" onClick={() => { setMenuOpen(false); setChatOpen(true); }} aria-label="Ask Dhananjeyan's Personal Assistant">
            <span className="pulse" />
            <span>Ask<span className="ask-the"> the</span> AI</span>
          </button>
          <button
            className="burger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="sheet"
          >
            <span /><span />
          </button>
        </div>
      </nav>

      <div className="sheet" id="sheet" aria-hidden={!menuOpen}>
        <nav className="sheet-links" aria-label="Mobile navigation">
          {LINKS.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} style={{ "--i": i } as React.CSSProperties} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
              <span>{String(i + 1).padStart(2, "0")}</span>{l.label}
            </a>
          ))}
        </nav>
        <div className="sheet-foot" style={{ "--i": 4 } as React.CSSProperties}>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" tabIndex={menuOpen ? 0 : -1}>GitHub ↗</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" tabIndex={menuOpen ? 0 : -1}>LinkedIn ↗</a>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" tabIndex={menuOpen ? 0 : -1}>Resume ↗</a>
        </div>
      </div>
    </>
  );
}
