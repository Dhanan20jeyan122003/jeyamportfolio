import { Fragment } from "react";

/**
 * Word-by-word reveal heading. Wrap the word to underline in *stars*: "A few things I'm *proud* of."
 * Use _ inside a starred phrase for a space ("*Let's_talk.*") and a lone | for a line break.
 * The parent needs the `split` class + data-reveal so it gets `.in` when scrolled into view.
 */
export default function SplitWords({ text, step = 0.07, start = 0.05 }: { text: string; step?: number; start?: number }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((raw, i) => {
        if (raw === "|") return <br key={i} />;
        const proud = raw.startsWith("*");
        const w = proud ? raw.replace(/\*/g, "").replace(/_/g, " ") : raw;
        const d = { "--d": `${start + i * step}s` } as React.CSSProperties;
        return (
          <Fragment key={i}>
            <span className="word" style={proud ? { overflow: "visible" } : undefined}>
              <span className={proud ? "proud" : undefined} style={d}>
                {w}
                {proud && (
                  <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength={1} d="M3 13 Q 28 3 52 12 T 101 12 T 150 12 T 197 10" />
                  </svg>
                )}
              </span>
            </span>{" "}
          </Fragment>
        );
      })}
    </>
  );
}
