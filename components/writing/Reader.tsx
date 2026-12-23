"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Arrow } from "@/components/brand/Brand";
import { useLanguage } from "@/components/LanguageProvider";
import { useBookOrigin } from "@/hooks/useFeatured";
import { bookmarkKey, chapterPath, shelf, type Book } from "@/data/writing";
import { PagedBook } from "./PagedBook";
import { start, type Position } from "./pagination";
import s from "./Reader.module.css";

const settingsKey = "leo-reader-settings";
const sizes = [-2, 0, 2, 4];

function Bowl() {
  return (
    <svg width="52" height="42" viewBox="0 0 52 42" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path d="M7 23c2 8 9 13 19 13s17-5 19-13M18 36v3h16v-3" />
        <ellipse cx="26" cy="22" rx="19" ry="3" />
        <path d="M19 16c3-5-5-6-1-11m8 10c4-6-6-6 0-14m7 14c3-4-4-5-1-9" />
        <path d="m35 21 14-12m-11 12 13-9" />
      </g>
    </svg>
  );
}

export function Reader({ book, index, children }: { book: Book; index: number; children: ReactNode }) {
  const cn = useLanguage().language === "cn";
  const [mode, setMode] = useState<"pages" | "scroll" | null>(null);
  const position = useRef<Position>(start);
  const [night, setNight] = useState(false);
  const [size, setSize] = useState(1);
  const [percent, setPercent] = useState(0);
  const [panel, setPanel] = useState<"contents" | "settings">("contents");
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const resizeAnchor = useRef<{ paragraph: HTMLElement; top: number } | null>(null);
  const chapter = book.chapters[index];
  const next = book.chapters[index + 1];
  const previous = book.chapters[index - 1];
  const contents = cn ? "目录" : "Contents";
  const settings = cn ? "阅读设置" : "Reading settings";
  const origin = useBookOrigin();
  const href = (i: number) => chapterPath(book.slug, i + 1) + origin;

  useLayoutEffect(() => {
    const requested = Number(/^#p-(\d+)$/.exec(location.hash)?.[1]);
    if (requested >= 1 && requested <= chapter.count) {
      position.current = { paragraph: requested, offset: 0 };
    }
    setMode("pages");
    try {
      const saved = JSON.parse(localStorage.getItem(bookmarkKey(book.slug)) || "null");
      if (requested > 0 && saved?.index === index && saved.paragraph === requested && Number.isInteger(saved.offset)) {
        position.current = { paragraph: requested, offset: saved.offset };
      }
      const preferences = JSON.parse(localStorage.getItem(settingsKey) || "null");
      if (Number.isInteger(preferences?.size) && sizes[preferences.size] !== undefined) setSize(preferences.size);
      if (preferences?.mode === "scroll") setMode("scroll");
      if (preferences?.night === true) setNight(true);
    } catch { /* Browser storage may be disabled. */ }
  }, [book.slug, chapter.count, index]);

  useLayoutEffect(() => {
    const anchor = resizeAnchor.current;
    if (!anchor) return;
    window.scrollBy({ top: anchor.paragraph.getBoundingClientRect().top - anchor.top, behavior: "instant" });
    resizeAnchor.current = null;
  }, [size]);

  // Skip a clipped line left over from the previous paragraph under the running header.
  function readingLine() {
    const lineHeight = parseFloat(getComputedStyle(body.current!).lineHeight);
    return bar.current!.offsetHeight + lineHeight / 2;
  }

  useLayoutEffect(() => {
    if (mode !== "scroll") return;
    const paragraphs = Array.from(body.current!.querySelectorAll("p"));
    let frame = 0;
    let last = "";
    function update() {
      frame = 0;
      const edge = readingLine();
      const bounds = body.current!.getBoundingClientRect();
      const viewport = innerHeight - edge;
      const end = bounds.bottom <= innerHeight + 2;
      const progress = end ? 100 : Math.max(0, Math.floor(100 * (edge - bounds.top) / Math.max(1, bounds.height - viewport)));
      setPercent(progress);

      // Store a paragraph instead of a pixel offset so the bookmark survives reflow.
      let low = 0, high = paragraphs.length - 1;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (paragraphs[mid].getBoundingClientRect().bottom <= edge) low = mid + 1;
        else high = mid;
      }
      position.current = { paragraph: low + 1, offset: 0 };
      const mark = JSON.stringify({ index, ...position.current, finished: end && !next });
      if (last === mark) return;
      last = mark;
      try { localStorage.setItem(bookmarkKey(book.slug), mark); } catch { /* optional */ }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(() => {
      if (position.current.paragraph > 1)
        paragraphs[position.current.paragraph - 1]?.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
      update();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(body.current!);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [book.slug, index, next, mode]);

  function configure(newSize: number, dark: boolean, newMode = mode) {
    if (mode === "scroll" && newSize !== size && scrollY > 0) {
      const edge = readingLine();
      const paragraph = Array.from(body.current!.querySelectorAll("p")).find((p) => p.getBoundingClientRect().bottom > edge);
      if (paragraph) resizeAnchor.current = { paragraph, top: paragraph.getBoundingClientRect().top };
    }
    setSize(newSize);
    setNight(dark);
    setMode(newMode);
    try { localStorage.setItem(settingsKey, JSON.stringify({ size: newSize, night: dark, mode: newMode })); } catch { /* optional */ }
  }

  function open(which: typeof panel) {
    setPanel(which);
    dialog.current?.showModal();
  }

  const text = (
    <>
      <header className={s.title}>
        <Bowl />
        <p>第{chapter.number}章</p>
        <h1>{chapter.title}</h1>
      </header>
      <div ref={body} className={s.prose} style={{ fontSize: "calc(var(--type) + " + sizes[size] + "px)" }}>
        {children}
      </div>
    </>
  );

  return (
    <div className={s.reader} data-night={night} data-mode={mode}>
      <header ref={bar} className={s.toolbar}>
        <Link href={shelf + origin} prefetch={false} aria-label={cn ? "返回写作" : "Back to writing"}>
          <Arrow size={18} angle={180} /> {cn ? "写作" : "Writing"}
        </Link>
        <span lang="zh-CN">{book.title}<i> / </i>{chapter.title}</span>
        <div>
          <button onClick={() => open("contents")} aria-haspopup="dialog">
            <svg width="17" height="16" viewBox="0 0 18 16" stroke="currentColor" strokeWidth="1.35" aria-hidden>
              <path d="M0 2h2m3 0h13M0 8h2m3 0h13M0 14h2m3 0h13" />
            </svg>
            {contents}
          </button>
          <button aria-label={settings} title={settings} onClick={() => open("settings")} aria-haspopup="dialog">Aa</button>
        </div>
        <div className={s.progress} role="progressbar" aria-label={cn ? "本章进度" : "Chapter progress"}
          aria-valuenow={percent} style={{ transform: "scaleX(" + percent / 100 + ")" }} />
      </header>

      {mode === "pages" ? (
        <PagedBook book={book} index={index} size={size} position={position} onProgress={setPercent}>
          {text}
        </PagedBook>
      ) : (
        <main className={s.page}>
          <article lang="zh-CN">
            {text}
            <div className={s.finish}>{next ? "·　·　·" : "全书完"}</div>
          </article>
          <nav className={s.navigation} aria-label={cn ? "切换章节" : "Chapter navigation"}>
            <Link href={previous ? href(index - 1) : shelf + origin} prefetch={false}>
              <Arrow size={17} angle={180} />
              <span><small>{previous ? (cn ? "上一章" : "Previous") : (cn ? "返回写作" : "Writing")}</small>
                {previous?.title ?? book.title}</span>
            </Link>
            <Link href={next ? href(index + 1) : shelf + origin} prefetch={false}>
              <span><small>{next ? (cn ? "下一章" : "Next") : (cn ? "返回写作" : "Writing")}</small>
                {next?.title ?? book.title}</span>
              <Arrow size={17} />
            </Link>
          </nav>
        </main>
      )}

      <dialog ref={dialog} className={s.panel} aria-labelledby="panel-heading" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div>
          <header>
            <h2 id="panel-heading">{panel === "contents" ? book.title : settings}</h2>
            <button autoFocus onClick={() => dialog.current?.close()} aria-label={cn ? "关闭" : "Close"}>
              <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                <path d="M2 2l16 16M2 18 18 2" />
              </svg>
            </button>
          </header>
          {panel === "contents" ? (
            <nav aria-label={contents}>
              {book.chapters.map((entry, i) => (
                <Link href={href(i)} lang="zh-CN" aria-current={i === index ? "page" : undefined}
                  key={entry.number} prefetch={false} onClick={() => dialog.current?.close()}>
                  <small>{entry.number}</small> {entry.title}
                  {i === index && <em>{percent}%</em>}
                </Link>
              ))}
            </nav>
          ) : (
            <div className={s.settings}>
              <div>
                <span>{cn ? "阅读方式" : "Layout"}</span>
                <button aria-pressed={mode === "pages"} onClick={() => configure(size, night, "pages")}>{cn ? "翻页" : "Pages"}</button>
                <button aria-pressed={mode === "scroll"} onClick={() => configure(size, night, "scroll")}>{cn ? "滚动" : "Scroll"}</button>
              </div>
              <div>
                <span>{cn ? "字号" : "Size"}</span>
                <button disabled={size === 0} aria-label={cn ? "减小字号" : "Smaller text"} onClick={() => configure(size - 1, night)}>A−</button>
                <button disabled={size === sizes.length - 1} aria-label={cn ? "增大字号" : "Larger text"} onClick={() => configure(size + 1, night)}>A+</button>
              </div>
              <div>
                <span>{cn ? "纸色" : "Theme"}</span>
                <button aria-pressed={!night} onClick={() => configure(size, false)}>{cn ? "米白" : "Paper"}</button>
                <button aria-pressed={night} onClick={() => configure(size, true)}>{cn ? "夜间" : "Night"}</button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
