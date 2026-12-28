"use client";

import { useEffect, useRef, useState } from "react";
import SplitWords from "./SplitWords";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/lib/portfolioData";

const Arrow = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // older browsers / non-https
      const ta = Object.assign(document.createElement("textarea"), { value: EMAIL });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className={`copy${copied ? " done" : ""}`} onClick={copy} aria-label={`Copy email address ${EMAIL}`}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </svg>
      <span aria-live="polite">{copied ? "Copied to clipboard ✓" : EMAIL}</span>
    </button>
  );
}

/** Live India time; only ticks while the contact section is on screen. */
function Clock() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    const tick = () => { if (ref.current) ref.current.textContent = fmt.format(new Date()); };
    tick();
    const iv = setInterval(() => { if (!document.getElementById("contact")?.classList.contains("is-off")) tick(); }, 1000);
    return () => clearInterval(iv);
  }, []);
  return <span className="clock" ref={ref} suppressHydrationWarning>--:--</span>;
}

export default function Contact() {
  return (
    <section className="contact" id="contact" data-reveal data-offscreen>
      <span className="blob c1" /><span className="blob c2" /><span className="blob c3" />
      <div className="gridlines" />
      <div className="split" data-reveal>
        <span className="pill"><i />say hello</span>
        <h2><SplitWords text="Got a project? | *Let's_talk.*" /></h2>
      </div>
      <p className="sub2">Or just ask the orb up top — it&apos;s usually faster than email.</p>
      <div className="contact-actions">
        <a className="cta-btn coral mag" data-magnet="0.25" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Connect with Dhananjeyan M on LinkedIn">
          Get in touch
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
        <CopyEmail />
      </div>
      <div className="socials">
        <a className="soc" href={`mailto:${EMAIL}`} aria-label="Send Email to Dhananjeyan M">Email <Arrow /></a>
        <a className="soc" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="Dhananjeyan M GitHub Profile">GitHub <Arrow /></a>
        <a className="soc" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Dhananjeyan M LinkedIn Profile">LinkedIn <Arrow /></a>
        <a className="soc" href={RESUME_URL} target="_blank" rel="noopener noreferrer" aria-label="Download Dhananjeyan M Resume">Resume <Arrow /></a>
      </div>
      <div className="foot">
        <span>© {new Date().getFullYear()} Dhananjeyan M</span>
        <span>local time · <Clock /> IST</span>
        <a href="#top">back to top ↑</a>
      </div>
    </section>
  );
}
