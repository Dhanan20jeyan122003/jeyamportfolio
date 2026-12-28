import { TECH_BELT, type Tech } from "@/lib/portfolioData";

const chip = ([name, mark, c, fg = "#fff"]: Tech, i: number, copy: number) => (
  <span key={`${copy}-${name}`} className="tech" style={{ "--c": c, "--fg": fg, "--i": copy === 1 ? i + 9 : i } as React.CSSProperties} aria-hidden={copy > 0}>
    <b>{mark}</b>{name}
  </span>
);

/** Dark band with two rows of logo-badge chips moving in opposite directions (speed reacts to scrolling — see SiteEffects). */
export default function TechBelt() {
  return (
    <section className="belt" id="belt" aria-label="Tech stack" data-reveal data-offscreen>
      <div className="belt-band">
        <span className="belt-tag">my stack</span>
        {TECH_BELT.map((row, r) => (
          <div className="belt-row" key={r}>
            {/* 4 copies so the -50% loop is seamless on wide screens */}
            <div className={`mq-track${r === 1 ? " rev" : ""}`}>
              {[0, 1, 2, 3].map((copy) => row.map((t, i) => chip(t, i, copy)))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
