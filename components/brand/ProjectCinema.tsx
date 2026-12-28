"use client";

import { useLayoutEffect, useRef } from "react";
import { catalogue } from "@/data/workCatalogue";
import { disciplines, type portfolio } from "@/data/portfolioProjects";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import Link from "./BrandLink";
import { number, Screening } from "./Work";
import { usePhotoDrag } from "./usePhotoDrag";
import s from "./ProjectCinema.module.css";

type Project = (typeof portfolio)[number];
const cover = (project: Project) =>
  "image" in project
    ? project.image
    : "/projects/poster-design/thumbnails/event-ad-posters/19_event_ad_poster.jpg";

export function CinemaButton({ items, open }: { items: Project[]; open: () => void }) {
  const { language } = useLanguage();
  return (
    <button className={s.launch} onClick={open} aria-haspopup="dialog">
      <span aria-hidden>
        {items
          .filter((_, i) => i % Math.ceil(items.length / 3) === 0)
          .map((item) => {
            return <img key={item.id} alt="" src={cover(item)} loading="lazy" />;
          })}
      </span>
      {language === "cn" ? "沉浸浏览" : "Focus view"}
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M2 8V3h5m6 0h5v5m0 4v5h-5m-6 0H2v-5" />
      </svg>
    </button>
  );
}

function browseKeys(index: number, count: number, select: (index: number) => void) {
  return (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }[e.key];
    if (typeof next !== "number") return;
    e.preventDefault();
    select((next + count) % count);
  };
}

export function ThumbnailRail({
  frames,
  index,
  select,
  featured = false,
}: {
  frames: { image: string; title: string }[];
  index: number;
  select: (i: number) => void;
  featured?: boolean;
}) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const rail = useRef<HTMLDivElement>(null);
  const step = (delta: number) => select((index + delta + frames.length) % frames.length);
  useLayoutEffect(() => {
    const row = rail.current!;
    const button = row.children[index] as HTMLButtonElement;
    row.scrollTo({
      left: button.offsetLeft + (button.offsetWidth - row.clientWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    if (row.contains(document.activeElement)) button.focus({ preventScroll: true });
  }, [index]);

  return (
    <div
      className={s.controls}
      data-featured={featured}
      onKeyDown={featured ? browseKeys(index, frames.length, select) : undefined}
    >
      <button
        onClick={() => step(-1)}
        aria-label={
          featured ? (cn ? "上一件精选" : "Previous selection") : cn ? "上一件作品" : "Previous work"
        }
      >
        <Arrow angle={180} />
      </button>
      <div className={s.strip} ref={rail}>
        {frames.map((item, i) => (
          <button
            key={item.image}
            aria-label={item.title}
            aria-pressed={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
          >
            <img alt="" loading="lazy" draggable={false} src={item.image} />
          </button>
        ))}
      </div>
      <button
        onClick={() => step(1)}
        aria-label={featured ? (cn ? "下一件精选" : "Next selection") : cn ? "下一件作品" : "Next work"}
      >
        <Arrow />
      </button>
    </div>
  );
}

export function ProjectCinema({
  items,
  active,
  select,
  close,
}: {
  items: Project[];
  active: Project;
  select: (item: Project) => void;
  close: () => void;
}) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const index = items.indexOf(active);
  const step = (delta: number) => select(items[(index + delta + items.length) % items.length]);
  const drag = usePhotoDrag(step);

  return (
    <Screening
      label={cn ? "沉浸浏览" : "Focus view"}
      onClose={close}
      onKeyDown={browseKeys(index, items.length, (i) => select(items[i]))}
    >
      <div className={s.cinema} {...drag}>
        <div className={s.screen} aria-hidden>
          {items.map((item) => (
            <div key={item.id} className={s.scene} data-current={active === item} data-image={item.id}>
              {item.id === "poster-design" ? (
                [18, 19, 21].map((n) => (
                  <img
                    key={n}
                    alt=""
                    src={"/projects/poster-design/thumbnails/event-ad-posters/" + n + "_event_ad_poster.jpg"}
                  />
                ))
              ) : (
                <img
                  alt=""
                  src={item.image}
                  decoding="async"
                  fetchPriority={active === item ? "high" : "low"}
                />
              )}
            </div>
          ))}
        </div>
        <div className={s.top}>
          <div>
            <b>{number(index + 1)}</b> / {number(items.length)}
          </div>
          <button onClick={close} aria-label={cn ? "关闭沉浸浏览" : "Close focus view"}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
            >
              <path d="M3 3l14 14M17 3 3 17" />
            </svg>
          </button>
        </div>
        <div className={s.description}>
          <div aria-live="polite" aria-atomic="true">
            <div key={active.id}>
              <small>{disciplines[active.type][language]}　/　{active.title[language]}</small>
              <h2>{catalogue[active.id].name[language]}</h2>
              <p>{active.text[language]}</p>
            </div>
          </div>
          <Link href={"/projects/" + active.id} prefetch={false}>
            {cn ? "进入项目" : "Open project"}
            <Arrow angle={-45} size={19} />
          </Link>
        </div>
        <ThumbnailRail
          frames={items.map((item) => ({ title: item.title[language], image: cover(item) }))}
          index={index}
          select={(i) => select(items[i])}
        />
      </div>
    </Screening>
  );
}
