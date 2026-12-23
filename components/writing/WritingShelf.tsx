"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { Arrow } from "@/components/brand/Brand";
import { WorkPage } from "@/components/brand/Work";
import { useBookOrigin } from "@/hooks/useFeatured";
import { bookmarkKey, chapterPath, writingTitle, type Book } from "@/data/writing";
import brand from "@/components/brand/Brand.module.css";
import s from "./WritingShelf.module.css";

type Bookmark = { index: number; paragraph: number; offset?: number; finished: boolean };

function BookFeature({ book, first }: { book: Book; first: boolean }) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const origin = useBookOrigin();
  const router = useRouter();
  const stage = useRef<HTMLAnchorElement>(null);
  const [opening, setOpening] = useState(false);
  const [saved, setSaved] = useState<Bookmark>();
  const contents = book.slug + "-contents";
  const Heading = first ? "h1" : "h2";

  useEffect(() => {
    function readBookmark() {
      try {
        const mark = JSON.parse(localStorage.getItem(bookmarkKey(book.slug)) || "null");
        if (mark && Number.isInteger(mark.index) && Number.isInteger(mark.paragraph) &&
          mark.paragraph >= 1 && mark.paragraph <= book.chapters[mark.index]?.count) setSaved(mark);
      } catch { /* Storage is optional. */ }
    }
    readBookmark();
    window.addEventListener("pageshow", readBookmark);
    return () => window.removeEventListener("pageshow", readBookmark);
  }, [book]);

  const resume = saved && !saved.finished ? saved : null;
  const action = resume ? (cn ? "继续阅读" : "Resume") : saved?.finished ? (cn ? "重新阅读" : "Read again") : (cn ? "开始阅读" : "Start reading");
  const href = resume
    ? chapterPath(book.slug, resume.index + 1) + origin + (resume.paragraph > 1 || resume.offset ? "#p-" + resume.paragraph : "")
    : chapterPath(book.slug, 1) + origin;

  function openBook(event: { preventDefault: () => void }) {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    if (box.bottom < 48 || box.top > innerHeight - 48) return;
    event.preventDefault();
    if (opening) return;
    const scale = Math.min(1.32, innerWidth * .44 / box.width, innerHeight * .78 / box.height);
    el.style.setProperty("--shift-x", innerWidth / 2 - box.left + "px");
    el.style.setProperty("--shift-y", (innerHeight - box.height) / 2 - box.top + "px");
    el.style.setProperty("--zoom", String(scale));
    router.prefetch(href.split("#")[0]);
    setOpening(true);
  }

  useEffect(() => {
    if (!opening) return;
    const turn = window.setTimeout(() => router.push(href), 920);
    const reset = window.setTimeout(() => setOpening(false), 2400);
    return () => { clearTimeout(turn); clearTimeout(reset); };
  }, [opening, href, router]);

  return (
    <article className={s.feature} id={book.slug} data-opening={opening}>
      <div className={s.hero}>
        <div className={s.copy}>
          <p className={brand.eyebrow}>{writingTitle[language]}　/　{book.genre[language]}</p>
          <Heading lang={cn ? "zh-CN" : "en"}>{cn ? book.title : book.englishTitle}</Heading>
          <p className={s.credits}>
            <span>{cn ? book.author + " 著" : "Leo Li"}</span>
            <span>{cn ? "全" + book.chapters.at(-1)!.number + "章" : book.chapters.length + " chapters"}</span>
            <span>{cn ? "约 " + (book.length / 10000).toFixed(1) + " 万字" : "Chinese"}</span>
          </p>
          <blockquote lang={cn ? "zh-CN" : "en"}>“{cn ? book.opening : book.openingEn}”</blockquote>
          <div className={s.actions}>
            <Link className={s.read} href={href} onNavigate={openBook}>{action} <Arrow size={19} /></Link>
            <a className={s.browse} href={"#" + contents}>
              {cn ? "章节目录" : "Contents"} <Arrow size={17} angle={90} />
            </a>
          </div>
          {resume && <p className={s.saved}>
            {cn ? "上次读到" : "Last read"}　{book.chapters[resume.index].number}　{book.chapters[resume.index].title}
          </p>}
        </div>
        <Link ref={stage} className={s.stage} href={href} aria-label={cn ? "打开《" + book.title + "》" : "Open " + book.englishTitle}
          onNavigate={openBook}>
          <div className={s.volume}>
            <div className={s.endpaper} aria-hidden lang="zh-CN">
              <span>{book.title}</span>
              <small>{book.author}</small>
            </div>
            <div className={s.board}>
              <div className={s.lining} aria-hidden />
              <div className={s.jacket} data-art={book.cover} lang="zh-CN" aria-hidden>
                <img src={book.cover} alt="" width={1024} height={1536} fetchPriority={first ? "high" : "low"} />
                <span>{book.title}</span>
                <small>{book.author}　著</small>
                <i>陽</i>
              </div>
            </div>
          </div>
        </Link>
      </div>

      <section className={s.contents} id={contents} aria-labelledby={contents + "-heading"}>
        <div>
          <p className={brand.eyebrow}>{cn ? "Contents" : "Chapters"}</p>
          <h2 id={contents + "-heading"}>{cn ? "章节目录" : "Contents"}</h2>
        </div>
        <ol>
          {book.chapters.map((chapter, i) => (
            <li key={chapter.number}>
              <Link href={chapterPath(book.slug, i + 1) + origin} prefetch={false} lang="zh-CN">
                <small>{chapter.number}</small>
                <span>{chapter.title}</span>
                {resume?.index === i && <em>{cn ? "上次读到" : "Last read"}</em>}
                <time dateTime={"PT" + Math.ceil(chapter.length / 400) + "M"}>
                  {cn ? "约 " : "~"}{Math.ceil(chapter.length / 400)} {cn ? "分钟" : "min"}
                </time>
                <Arrow size={18} angle={-45} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

export function WritingShelf({ books }: { books: Book[] }) {
  const { language } = useLanguage();
  useEffect(() => {
    // Old travel links now open the same frame in Photography.
    function showPhoto() {
      const photo = /^#note-(pw-\d+)$/.exec(location.hash);
      if (photo) location.replace("/projects/photography#photo-" + photo[1]);
    }
    showPhoto();
    window.addEventListener("hashchange", showPhoto);
    return () => window.removeEventListener("hashchange", showPhoto);
  }, []);
  return (
    <WorkPage id="articles">
      {books.length > 1 && (
        <nav className={s.catalog} aria-label={writingTitle[language]}>
          {books.map((book) => <a key={book.slug} href={"#" + book.slug}>{book.title}</a>)}
        </nav>
      )}
      {books.map((book, i) => <BookFeature key={book.slug} book={book} first={i === 0} />)}
    </WorkPage>
  );
}
