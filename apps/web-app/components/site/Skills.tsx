import SplitWords from "./SplitWords";
import { SKILLS, type SkillIcon } from "@/lib/portfolioData";

const ICONS: Record<SkillIcon, JSX.Element> = {
  spark: (<><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>),
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  db: (<><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>),
  tool: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
};

const TILT = [-2, 1.5, -1.5, 2];

/** Four skill cards: chips pop in one by one, a spotlight follows the mouse (see SiteEffects). */
export default function Skills() {
  return (
    <section className="skills" id="skills" data-offscreen>
      <div className="split" data-reveal>
        <span className="pill violet"><i />capabilities</span>
        <h2 className="sec-h2"><SplitWords text="Tools of the *trade.*" /></h2>
      </div>
      <div className="skill-grid">
        {SKILLS.map((s, i) => (
          <div
            key={s.title}
            className="skill"
            data-reveal
            data-spot
            style={{
              "--accent": s.accent, "--accent-text": s.accentText ?? s.accent, "--on-accent": s.onAccent ?? "#fff",
              "--d": `${i * 0.1}s`, "--r": `${TILT[i]}deg`,
            } as React.CSSProperties}
          >
            <span className="cnt">{String(s.items.length).padStart(2, "0")} skills</span>
            <div className="ico">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[s.icon]}
              </svg>
            </div>
            <h3>{s.title}</h3>
            <div className="sks">
              {s.items.map((k, j) => <span key={k} className="sk" style={{ "--i": j } as React.CSSProperties}>{k}</span>)}
            </div>
            <span className="bigN" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
