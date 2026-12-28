"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor ring with labels ("View", "Ask", "Hi!") for elements that carry data-cursor.
 * Perf: eased with requestAnimationFrame only while the mouse is moving, moved with a transform
 * (no React state per mousemove). Not active on touch devices.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty, frame = 0;
    const step = () => {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const blocked = !!document.querySelector(".modal.open") || !!t.closest(".src, .chat");
      const labelled = blocked ? null : t.closest<HTMLElement>("[data-cursor]");
      if (labelled && labelRef.current) labelRef.current.textContent = labelled.dataset.cursor || "";
      el.classList.toggle("view", !!labelled);
      el.classList.toggle("hover", !labelled && !!t.closest("a, button, [role='button'], textarea, input"));
    };

    step();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span ref={labelRef}>View</span>
    </div>
  );
}
