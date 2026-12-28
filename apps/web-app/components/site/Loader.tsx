"use client";

import { useEffect, useRef } from "react";
import { fireIntro, prefersReducedMotion } from "@/lib/intro";

const NAME = "Dhananjeyan".split("");
const SEEN_KEY = "pf-intro-seen";

/**
 * Short branded intro on the first visit of a session.
 * Repeat visits skip it (layout.tsx adds html.no-intro before paint, so there is no flash).
 */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem(SEEN_KEY); sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
    const skip = seen || prefersReducedMotion();
    if (skip) { ref.current?.classList.add("done"); fireIntro(); return; }

    const t1 = setTimeout(() => ref.current?.classList.add("done"), 1300);
    const t2 = setTimeout(fireIntro, 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div>
        <div className="loader-logo">
          {NAME.map((ch, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{ch}</span>)}
          <span className="dot" style={{ "--i": NAME.length } as React.CSSProperties}>.</span>
        </div>
        <div className="loader-bar"><i /></div>
      </div>
    </div>
  );
}
