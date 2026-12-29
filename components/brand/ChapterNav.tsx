"use client";

import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import s from "./ChapterNav.module.css";

type Chapters = readonly (readonly string[])[];
const num = (i: number) => String(i).padStart(2, "0");
const motion = (distance = 0) =>
  Math.abs(distance) > innerHeight * 1.4 || matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant" : "smooth";

export function ChapterNav({ items, label }: { items: Chapters; label?: string }) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const id = useId();
  const keys = items.map(([key]) => key).join(" ");
  const name = (i: number) => items[i][cn ? 1 : 2];
  useLayoutEffect(() => {
    const nav = bar.current!;
    const nodes = keys.split(" ").map(key => document.getElementById(key));
    const page = nav.closest("main")!;
    let frame = 0;
    const update = () => {
      frame = 0;
      const threshold = nav.getBoundingClientRect().bottom + Math.min(innerHeight * .16, 130);
      let at = 0;
      nodes.forEach((node, i) => {
        if (node && node.getBoundingClientRect().top <= threshold) at = i;
      });
      setActive(at);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    nodes.forEach(node => node?.setAttribute("data-chapter", ""));
    // Keep a shared chapter in place through initial font and media layout, never fight manual scrolling.
    const hash = location.hash;
    const target = nodes.find(node => "#" + node?.id === hash);
    const cancel = new AbortController();
    const stop = () => cancel.abort();
    const timeout = window.setTimeout(stop, 1400);
    for (const event of ["wheel","touchstart","pointerdown","keydown","hashchange"])
      window.addEventListener(event, stop, { passive:true, signal:cancel.signal });
    const observer = new ResizeObserver(() => {
      if (target && !cancel.signal.aborted && location.hash === hash)
        target.scrollIntoView({ block: "start", behavior: "instant" });
      schedule();
    });
    observer.observe(page);
    observer.observe(nav);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      stop();
      clearTimeout(timeout);
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      nodes.forEach(node => node?.removeAttribute("data-chapter"));
    };
  }, [keys]);
  useLayoutEffect(() => {
    if (!open) return;
    const nav = bar.current!;
    const panel = document.getElementById(id);
    if (panel && panel.getBoundingClientRect().bottom > innerHeight - 16)
      nav.scrollIntoView({ block: "start", behavior: motion() });
    function outside(e: Event) {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus({preventScroll:true});
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, id]);

  function jump(e: MouseEvent, key: string) {
    if (e.currentTarget instanceof HTMLAnchorElement && (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)) return;
    const target = document.getElementById(key);
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    history.replaceState(history.state, "", "#" + key);
    if (!target.matches("a,button,[tabindex]")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: motion(target.getBoundingClientRect().top), block: "start" });
  }
  return (
    <nav data-chapters="" ref={bar} className={s.bar} aria-label={label || (cn ? "案例章节" : "Case chapters")}>
      <button type="button" className={s.toggle} ref={toggle} aria-controls={id} aria-expanded={open}
        aria-label={(cn ? "章节目录，当前 " : "Chapters, current ") + name(active)}
        onClick={() => setOpen(!open)}>
        <span>{cn ? "目录" : "Chapters"}</span>
        <b>{name(active)}</b>
        <Arrow angle={open ? -90 : 90} size={15} />
      </button>
      <div id={id} data-open={open} className={s.links}>
        {items.map(([key], i) => (
          <a key={key} href={"#" + key} aria-current={active === i ? "location" : undefined}
            onClick={e => jump(e, key)}>
            <span>{num(i + 1)}</span>{name(i)}
          </a>
        ))}
      </div>
      {active + 1 < items.length && (
        <button type="button" className={s.next} onClick={e => jump(e, items[active+1][0])}
          aria-label={(cn ? "下一章 " : "Next chapter ") + name(active+1)}>
          {cn ? "下一章" : "Next"}<Arrow size={14} />
        </button>
      )}
      <button className={s.top} type="button" aria-label={cn ? "返回项目开头" : "Back to project start"}
        onClick={() => {
          setOpen(false);
          history.replaceState(history.state, "", location.pathname + location.search);
          const heading = bar.current?.closest("main")?.querySelector("h1");
          if (heading) { heading.tabIndex = -1; heading.focus({preventScroll: true}); }
          window.scrollTo({top:0, behavior: motion(scrollY)});
        }}><Arrow angle={-90} size={17} /></button>
    </nav>
  );
}
