"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { photos } from "@/data/photoJournal";
import { useLanguage } from "../LanguageProvider";
import { Artwork, useGallery, WorkPage, number } from "./Work";
import a from "./Work.module.css";
import s from "./PhotoJournal.module.css";

export default function PhotoJournal() {
  const cn = useLanguage().language === "cn";
  const frames = photos.map((p) => ({
    photo: true,
    src: p.src,
    preview: p.index === 21 ? "/portfolio/hualien.webp" : p.thumbnailSrc,
    meta: (cn ? p.location : p.en.place) + "　/　" + p.date,
    title: cn ? p.title : p.en.title,
    body: cn ? p.caption : p.en.caption,
  }));
  const gallery = useGallery(frames);
  const [grid, setGrid] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const album = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  function changeView(next: boolean) {
    if (next === grid) return;
    if (!bar.current || !album.current) return;
    const edge = bar.current.getBoundingClientRect().bottom;
    if (album.current.getBoundingClientRect().top < edge) {
      anchor.current =
        Array.from(album.current.querySelectorAll<HTMLElement>("article")).find(
          (el) => el.getBoundingClientRect().bottom > edge + 30,
        ) ?? null;
    }
    setGrid(next);
  }
  useLayoutEffect(() => {
    anchor.current?.scrollIntoView({ behavior: "instant", block: "start" });
    anchor.current = null;
  }, [grid]);
  return (
    <WorkPage id="photography" title={cn ? "旅途摄影" : "On the road"}>
      <div className={a.journal}>
        <div
          ref={bar}
          data-photo-toolbar
          className={s.toolbar}
          role="group"
          aria-label={cn ? "摄影浏览方式" : "Photo layout"}
        >
          <span>
            {number(frames.length)} {cn ? "幅作品" : "photographs"}
          </span>
          <button aria-pressed={!grid} onClick={() => changeView(false)}>
            {cn ? "画册" : "Essay"}
          </button>
          <button aria-pressed={grid} onClick={() => changeView(true)}>
            {cn ? "缩略图" : "Grid"}
          </button>
        </div>
        <div ref={album} className={s.photos} data-grid={grid}>
          {frames.map((item, i) => (
            <article id={"photo-" + photos[i].id} key={item.src}>
              <Artwork item={item} open={() => gallery.open(i)} priority={i < 2} />
              <div>
                <small>
                  {number(i + 1)}　—　{item.meta}
                </small>
                <h2>{item.title}</h2>
              </div>
            </article>
          ))}
        </div>
      </div>
      {gallery.viewer}
    </WorkPage>
  );
}
