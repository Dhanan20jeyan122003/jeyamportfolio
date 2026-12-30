import type { Project, ProjectVisual as V } from "@/lib/portfolioData";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;
const ECG = "M0 55 H70 L82 40 L92 70 L104 12 L116 90 L128 55 H200 L212 40 L222 70 L234 12 L246 90 L258 55 H330 L342 40 L352 70 L364 12 L376 90 L388 55 H400";

/** The little animated "screens" inside each project card (pure CSS animation). */
function Visual({ kind }: { kind: V }) {
  switch (kind) {
    case "ecg":
      return (
        <div className="glass ecg">
          <div className="ecg-top">
            <span className="mono live">heart-model.py · running</span>
            <svg className="heart" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.1 1.8-1.9 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" /></svg>
          </div>
          <svg className="line" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="ghost" d={ECG} />
            <path className="trace" pathLength={100} d={ECG} />
          </svg>
          <div className="ecg-stats">
            <div><span className="mono">model</span><b>Hybrid</b></div>
            <div><span className="mono">approach</span><b>ML + DL</b></div>
            <div><span className="mono">task</span><b>Diagnosis</b></div>
          </div>
        </div>
      );
    case "shop":
      return (
        <div className="shop">
          <div className="tiles">
            {[0, 1, 2].map((i) => (
              <div className="tile-wrap" key={i}><div className="glass tile" style={css({ "--i": i })}><div className="img" /><div className="l" /><div className="l s" /></div></div>
            ))}
          </div>
          <div className="glass cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2.5 3h3l2.6 12.3a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.5L22 8H6.2" /></svg>
            <span className="mono">cart</span><span className="badge">3</span>
          </div>
        </div>
      );
    case "school":
      return (
        <div className="glass school">
          <span className="mono live">attendance · this week</span>
          <div className="chart">
            {[62, 84, 48, 92, 70, 100, 56].map((h, i) => <div key={i} className={`bar${i === 5 ? " hl" : ""}`} style={css({ "--h": `${h}%`, "--i": i })} />)}
          </div>
          <div className="dots">{Array.from({ length: 20 }, (_, i) => <i key={i} style={css({ "--i": i })} />)}</div>
        </div>
      );
    case "chat":
      return (
        <div className="glass chatv">
          <div className="chatv-top"><span className="mono live">personal assistant · online</span><span className="cv-orb" /></div>
          <div className="cv-msg cv-user">what are his top skills?</div>
          <div className="cv-src"><span>resume</span><span>skills</span><span>projects</span></div>
          <div className="cv-slot">
            <div className="cv-typing"><i /><i /><i /></div>
            <div className="cv-msg cv-ai"><span>Java, React, Spring Boot and GenAI — LLMs, RAG and agents.</span></div>
          </div>
          <div className="cv-input"><span>Ask anything…</span><b /></div>
        </div>
      );
    case "sofa":
      return (
        <div className="studio">
          <div>
            <div className="sofa"><div className="back" /><div className="arm l" /><div className="arm r" /><div className="seat" /><div className="leg l" /><div className="leg r" /></div>
            <div className="sofa-shadow" />
          </div>
          <div className="swatches">{["#7C5CFF", "#FF4D6D", "#1B1030", "#ffffff"].map((c, i) => <i key={c} style={css({ "--c": c, "--i": i })} />)}</div>
        </div>
      );
    case "book":
      return (
        <div className="reader">
          <div className="book"><div className="half l" /><div className="half r" />{[0, 1, 2].map((i) => <div key={i} className="page" style={css({ "--i": i })} />)}</div>
          <div className="progress"><i /></div>
        </div>
      );
  }
}

/** Gradient preview (category chip, animated visual, big index number). */
export default function ProjectPreview({ p, index, withOpen }: { p: Project; index: number; withOpen?: boolean }) {
  return (
    <div className={`preview${p.light ? " light" : ""}`} style={css({ "--grad": p.grad })}>
      <span className="glow" />
      <span className="cat"><i />{p.catLabel}</span>
      <div className="visual" aria-hidden="true"><Visual kind={p.visual} /></div>
      <span className="idx" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      {withOpen && (
        <span className="open-btn" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </span>
      )}
    </div>
  );
}
