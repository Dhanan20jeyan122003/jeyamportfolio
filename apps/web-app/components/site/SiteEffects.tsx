"use client";

import { useEffect } from "react";

/**
 * Page-wide behaviour, mounted once at the end of the page:
 *  - "lite" mode for touch / reduced-motion / data-saver / weak devices
 *  - reveal-on-scroll ([data-reveal] gets .in once)
 *  - pause CSS animations in sections that are off screen ([data-offscreen] gets .is-off)
 *  - 3D tilt ([data-tilt="maxDeg"], optional [data-tilt-target] child), spotlight ([data-spot]), magnetic buttons ([data-magnet])
 *  - one rAF-throttled scroll handler: progress bar, nav hide/scrolled, scroll-spy pill, timeline fill, tech-belt speed
 */
export default function SiteEffects() {
  useEffect(() => {
    const html = document.documentElement;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite =
      !fine || reduce || !!nav.connection?.saveData || (nav.hardwareConcurrency || 8) <= 2 || (nav.deviceMemory || 8) <= 2;
    html.classList.toggle("lite", lite);

    const $$ = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
    const off: Array<() => void> = [];
    const listen = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window, type: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions
    ) => {
      const target = el as EventTarget;
      target.addEventListener(type, fn as EventListener, opts);
      off.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };

    /* reveal once */
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );
    $$("[data-reveal]").forEach((el) => io.observe(el));

    /* pause animations off screen */
    const offIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)),
      { rootMargin: "120px 0px" }
    );
    $$("[data-offscreen]").forEach((el) => offIO.observe(el));

    /* tilt, spotlight, magnet — rects measured once per hover, never per mouse move */
    if (!lite) {
      $$("[data-tilt]").forEach((el) => {
        const max = parseFloat(el.dataset.tilt || "8");
        const target = el.querySelector<HTMLElement>("[data-tilt-target]") || el;
        let r: DOMRect | null = null;
        listen(el, "pointerenter", () => { r = target.getBoundingClientRect(); });
        listen(el, "pointermove", (e) => {
          if (!r) return;
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.classList.add("tilting");
          target.style.setProperty("--mx", `${x * 100}%`);
          target.style.setProperty("--my", `${y * 100}%`);
          target.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
          target.style.setProperty("--ry", `${(x - 0.5) * max * 1.2}deg`);
        });
        listen(el, "pointerleave", () => {
          el.classList.remove("tilting");
          target.style.setProperty("--rx", "0deg");
          target.style.setProperty("--ry", "0deg");
        });
      });

      $$("[data-spot]").forEach((el) => {
        let r: DOMRect | null = null;
        listen(el, "pointerenter", () => { r = el.getBoundingClientRect(); });
        listen(el, "pointermove", (e) => {
          if (!r) return;
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
      });

      $$("[data-magnet]").forEach((el) => {
        const k = parseFloat(el.dataset.magnet || "0.3");
        let r: DOMRect | null = null;
        listen(el, "pointerenter", () => { r = el.getBoundingClientRect(); });
        listen(el, "pointermove", (e) => {
          if (!r) return;
          el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * k}px, ${(e.clientY - r.top - r.height / 2) * k}px)`;
        });
        listen(el, "pointerleave", () => { el.style.transform = ""; });
      });
    }

    /* scroll: progress, nav, scroll-spy, timeline, tech-belt velocity */
    const pbar = document.getElementById("pbar");
    const navEl = document.getElementById("nav");
    const navInd = document.getElementById("navInd");
    const links = $$<HTMLAnchorElement>("#links a[data-sec]");
    const timeline = document.getElementById("timeline");
    const tfill = document.getElementById("tfill");
    const about = document.getElementById("about");
    const belt = $$(".mq-track").flatMap((t) => (t.getAnimations ? t.getAnimations() : []));

    let lastY = window.scrollY, vel = 0, beltRaf = 0, beltDir = 1, lastRate = 1, active: string | null | undefined;

    const beltStep = () => {
      vel *= 0.9;
      if (Math.abs(vel) > 1) beltDir = vel > 0 ? 1 : -1;
      const rate = beltDir * (1 + Math.min(Math.abs(vel) * 0.12, 4));
      if (Math.abs(rate - lastRate) > 0.03) { lastRate = rate; belt.forEach((a) => (a.playbackRate = rate)); }
      if (Math.abs(vel) > 0.3) beltRaf = requestAnimationFrame(beltStep);
      else { belt.forEach((a) => (a.playbackRate = beltDir)); lastRate = beltDir; beltRaf = 0; }
    };

    const spy = () => {
      let cur: string | null = null;
      ["work", "about", "skills", "contact"].forEach((id) => {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top < window.innerHeight * 0.45) cur = id;
      });
      if (cur === active) return;
      active = cur;
      links.forEach((a) => a.classList.toggle("active", a.dataset.sec === cur));
      const a = links.find((l) => l.dataset.sec === cur);
      if (navInd) {
        if (a) { navInd.style.opacity = "1"; navInd.style.width = `${a.offsetWidth}px`; navInd.style.transform = `translateX(${a.offsetLeft}px)`; }
        else navInd.style.opacity = "0";
      }
    };

    const onScroll = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (pbar) pbar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      if (navEl && !html.classList.contains("menu-open")) {
        navEl.classList.toggle("scrolled", y > 20);
        if (y > lastY + 4 && y > 400) navEl.classList.add("hide");
        else if (y < lastY - 4) navEl.classList.remove("hide");
      }
      vel = y - lastY;
      lastY = y;
      if (!lite && !beltRaf && Math.abs(vel) > 0.3 && belt.length) beltRaf = requestAnimationFrame(beltStep);
      if (timeline && tfill && !about?.classList.contains("is-off")) {
        const tl = timeline.getBoundingClientRect();
        tfill.style.setProperty("--p", String(Math.min(1, Math.max(0, (window.innerHeight * 0.65 - tl.top) / tl.height))));
      }
      spy();
    };

    let queued = false;
    listen(window, "scroll", () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; onScroll(); });
    }, { passive: true });
    listen(window, "resize", () => { active = undefined; onScroll(); });
    onScroll();

    return () => {
      io.disconnect();
      offIO.disconnect();
      off.forEach((f) => f());
      if (beltRaf) cancelAnimationFrame(beltRaf);
    };
  }, []);

  return null;
}
