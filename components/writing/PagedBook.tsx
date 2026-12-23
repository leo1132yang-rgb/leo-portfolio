"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { Arrow } from "@/components/brand/Brand";
import { useBookOrigin } from "@/hooks/useFeatured";
import { bookmarkKey, chapterPath, shelf, type Book } from "@/data/writing";
import { layoutPages, type Position } from "./pagination";
import { enterChapter, leaveChapter, turnPaper } from "./paperTurn";
import s from "./PagedBook.module.css";

type Props = {
  book: Book;
  index: number;
  size: number;
  position: RefObject<Position>;
  onProgress: (percent: number) => void;
  children: ReactNode;
};

export function PagedBook({ book, index, size, position, onProgress, children }: Props) {
  const cn = useLanguage().language === "cn";
  const origin = useBookOrigin();
  const router = useRouter();
  const chapter = book.chapters[index];
  const next = book.chapters[index + 1];
  const spread = useRef<HTMLDivElement>(null);
  const motion = useRef<HTMLDivElement>(null);
  const layout = useRef<ReturnType<typeof layoutPages> | null>(null);
  const opening = useRef(true);
  const finger = useRef<{x: number; y: number} | null>(null);
  const [view, setView] = useState({ page: 0, leaves: 1, total: 1 });
  const { page, leaves, total } = view;
  const pair = leaves === 2;
  const end = Math.min(page + leaves, total);
  const last = end === total;
  const first = index === 0 && page === 0;
  const progress = Math.round((last ? 1 : page / total) * 100);
  const forward = last ? (next ? (cn ? "下一章" : "Next chapter") : (cn ? "读完了" : "Finish")) : (cn ? "下一页" : "Next page");
  const backward = !page && index > 0 ? (cn ? "上一章" : "Previous chapter") : (cn ? "上一页" : "Previous page");

  const show = useCallback((target: number, animate: boolean) => {
    const info = layout.current;
    const node = spread.current;
    const host = motion.current;
    if (!info || !node || !host) return;
    const { leaves, total, stride } = info;
    const page = Math.floor(Math.max(0, Math.min(total - 1, target)) / leaves) * leaves;
    const old = Number(node.dataset.page || 0);
    const shouldTurn = animate && old !== page && !!node.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const snapshot = shouldTurn ? node.cloneNode(true) as HTMLElement : null;
    host.replaceChildren();
    node.dataset.page = String(page);
    node.style.setProperty("--offset", -page * stride + "px");
    node.querySelectorAll<HTMLElement>("[data-folio]").forEach((el, i) => {
      el.textContent = page + i < total ? String(page + i + 1) : "";
    });
    node.dataset.blank = String(leaves === 2 && page + 1 === total);
    if (snapshot) turnPaper(host, snapshot, node, page > old, leaves === 2);
    setView({ page, leaves, total });

    // Keep the same word through a resize. Only intentional turns move the bookmark.
    if (animate) position.current = info.bookmark(page);
    const finished = index === book.chapters.length - 1 && page + leaves >= total;
    try {
      localStorage.setItem(bookmarkKey(book.slug), JSON.stringify({ index, ...position.current, finished }));
    } catch { /* Optional storage. */ }
  }, [book, index, position]);

  useLayoutEffect(() => {
    const node = spread.current!;
    const article = node.querySelector("article")!;
    let lastSize = "";
    function measure() {
      const { width, height } = node.getBoundingClientRect();
      const count = parseInt(getComputedStyle(article).columnCount, 10) || 1;
      const key = [width, height, count, article.clientWidth, article.clientHeight].join("/");
      if (!width || !height || key === lastSize) return;
      lastSize = key;
      const info = layoutPages(article, width, count);
      layout.current = info;
      const back = opening.current && location.hash === "#last";
      const target = back ? info.total - 1 : info.locate(position.current);
      if (back) position.current = info.bookmark(Math.floor(target / count) * count);
      show(target, false);
      if (opening.current) enterChapter(motion.current!, node, count === 2);
      opening.current = false;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(article);
    function fontsChanged() { lastSize = ""; measure(); }
    document.fonts.addEventListener("loadingdone", fontsChanged);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fontsChanged);
    };
  }, [size, show, position]);

  useLayoutEffect(() => { onProgress(progress); }, [onProgress, progress]);

  const turn = useCallback((delta: number) => {
    if (delta < 0 && page === 0) {
      if (!index) return;
      const path = chapterPath(book.slug, index) + origin;
      leaveChapter(path, spread.current!, false);
      router.push(path + "#last");
    } else if (delta > 0 && last) {
      const path = next ? chapterPath(book.slug, index + 2) + origin : shelf + origin;
      if (next) leaveChapter(path, spread.current!, true);
      router.push(path);
    } else show(page + delta * leaves, true);
  }, [book.slug, index, last, leaves, next, page, router, show, origin]);

  useLayoutEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
      if ((event.target as Element).closest("input,textarea,select,[contenteditable]")) return;
      if (event.key === " " && (event.target as Element).closest("button,a")) return;
      if (["ArrowRight", "PageDown", " "].includes(event.key)) turn(event.shiftKey ? -1 : 1);
      else if (["ArrowLeft", "PageUp"].includes(event.key)) turn(-1);
      else if (event.key === "Home" || event.key === "End") show(event.key === "Home" ? 0 : total - 1, true);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [turn, show, total]);

  const folios = pair && end > page + 1 ? (page + 1) + "–" + end : String(page + 1);
  return (
    <main className={s.desk}>
      <div className={s.book}
        onPointerDown={(event) => {
          finger.current = event.isPrimary && !event.button ? {x: event.clientX, y: event.clientY} : null;
        }}
        onPointerCancel={() => { finger.current = null; }}
        onPointerUp={(event) => {
          const from = finger.current;
          finger.current = null;
          if (!from || !event.isPrimary || window.getSelection()?.isCollapsed === false) return;
          const dx = event.clientX - from.x;
          const dy = event.clientY - from.y;
          if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3) turn(dx < 0 ? 1 : -1);
          else if (Math.hypot(dx, dy) < 7) {
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            if (x > .6) turn(1);
            if (x < .4) turn(-1);
          }
        }}>
        <div className={s.spread} ref={spread}>
          <div className={s.running} aria-hidden lang="zh-CN">
            <span>{book.title}</span><span>{chapter.title}</span>
          </div>
          <article className={s.columns} lang="zh-CN">{children}</article>
          <div className={s.verso} aria-hidden lang="zh-CN">
            <small>{next ? "第" + next.number + "章" : book.author}</small>
            {next ? next.title : "全书完"}
          </div>
          <div className={s.folios} aria-hidden><span data-folio="" /><span data-folio="" /></div>
        </div>
        <div ref={motion} aria-hidden />
      </div>
      <nav className={s.turns} aria-label={cn ? "翻页" : "Turn pages"}>
        <button aria-label={backward} disabled={first} onClick={() => turn(-1)}>
          <Arrow angle={180} size={18} /><span>{backward}</span>
        </button>
        <div className={s.location}>
          <input type="range" aria-label={cn ? "本章页码" : "Page in chapter"}
            min={0} max={Math.ceil(total / leaves) - 1} value={page / leaves}
            aria-valuetext={folios + " / " + total}
            onChange={(e) => show(Number(e.target.value) * leaves, true)} />
          <output aria-live="polite" aria-atomic="true">{folios} / {total}</output>
        </div>
        <button aria-label={forward} onClick={() => turn(1)}>
          <span>{forward}</span><Arrow size={18} />
        </button>
      </nav>
    </main>
  );
}
