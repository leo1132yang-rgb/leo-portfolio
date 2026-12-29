"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import dynamic from "next/dynamic";
import Link from "./brand/BrandLink";
import { ToolStrip } from "./brand/HomeStudio";
import { Showreel } from "./brand/Showreel";
import { Arrow } from "./brand/Brand";
import { coverPhotos as photographs } from "@/data/photoJournal";
import { usePhotoDrag } from "./brand/usePhotoDrag";
import { useGallery } from "./brand/Work";
import b from "./brand/Brand.module.css";
import s from "./brand/Home.module.css";

// Outlined lettering keeps the name and the horizon in the i aligned on every device.
function Wordmark() {
  return (
    <svg viewBox="0 0 609 182" fill="currentColor" aria-hidden="true" focusable="false">
      <g className={s.givenName}>
        <path d="M1 7H88V10C64 11 59 14 59 29V151C59 163 62 166 78 166H82C105 166 114 152 125 118H129L122 170H1V167C21 166 25 163 25 150V28C25 14 21 11 1 10Z" />
        <path
          transform="translate(6)"
          fillRule="evenodd"
          d="M232 137C223 159 208 173 184 173C154 173 131 152 131 117C131 84 153 58 185 58C217 58 233 79 233 108H162V112C162 147 175 161 196 161C210 161 220 152 229 136ZM162 104H204C204 72 197 62 184 62C170 62 162 75 162 104Z"
        />
        <path
          transform="translate(10)"
          fillRule="evenodd"
          d="M295 58C328 58 353 82 353 115C353 148 328 173 295 173C262 173 237 149 237 116C237 83 262 58 295 58ZM293 62C276 62 269 81 269 111C269 146 277 169 297 169C314 169 321 151 321 120C321 86 313 62 293 62Z"
        />
      </g>
      <g className={s.surname} transform="translate(20)">
        <path d="M425 7H510L509 10C487 11 482 14 477 31L442 150C438 164 441 166 459 166H463C491 166 504 145 516 123H520L502 170H376L377 167C395 166 400 163 405 147L440 29C444 15 442 11 424 10Z" />
        <path
          transform="translate(4)"
          d="M518 93C529 70 542 58 559 58C573 58 580 68 574 85L551 149C546 162 554 166 562 158C568 152 574 143 578 136L581 138C569 162 556 173 540 173C523 173 518 162 525 143L548 80C552 69 546 65 539 71C533 76 526 86 521 94Z"
        />
      </g>
      <g className={s.sunrise} transform="translate(574 4) scale(.84)">
        <path d="M1 21a19 19 0 1 1 38 0zM1.4 24H38.6l-1.35 4H2.75zM4.7 31H35.3L32 34H8zM12 36.5H28Q20 40 12 36.5" />
      </g>
    </svg>
  );
}

const ConceptReel = dynamic(() => import("./VideoProjectsPage").then((m) => m.ConceptReel));

export function LeoHero({ embedded = false }: { embedded?: boolean }) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const [index, choose] = useState(0);
  const current = photographs[index];
  const album = useGallery(
    photographs.map((p) => ({
      photo: true,
      src: p.src,
      preview: "/portfolio/" + p.image + ".webp",
      meta: (cn ? p.location : p.en.place) + "　/　" + p.date,
      title: cn ? p.title : p.en.title,
      body: cn ? p.caption : p.en.caption,
    })),
    choose,
  );
  const [playing, setPlaying] = useState<"reel" | "concept" | null>(null);
  useEffect(() => {
    const sync = () => setPlaying(location.hash === "#showreel" ? "reel" : null);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function close() {
    if (location.hash === "#showreel")
      history.replaceState(history.state, "", location.pathname + location.search);
    setPlaying(null);
  }
  const cycle = (delta: number) => choose((i) => (i + delta + photographs.length) % photographs.length);
  const drag = usePhotoDrag(cycle);
  return (
    <>
      <section
        id="home"
        data-mobile-chapter={embedded ? "home" : undefined}
        className={s.hero + " leo-hero"}
        data-scene={current.image}
        aria-labelledby="leo-title"
        {...drag}
      >
        <div className={s.photos} aria-hidden>
          {photographs.map(({ image }, i) => (
            <div key={image} className={s.photo} data-photo={image} data-active={index === i}>
              <picture data-photo={image}>
                <img
                  alt=""
                  src={"/portfolio/" + image + ".webp"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                />
              </picture>
            </div>
          ))}
        </div>
        <div className={s.shade} aria-hidden="true" />
        <div className={b.wrap + " " + s.cover}>
          <div className={s.intro}>
            <p className={s.byline}>
              <span>李阳</span> Hong Kong
            </p>
            <h1 id="leo-title" className={s.name}>
              <span className="sr-only">Leo Li</span>
              <Wordmark />
            </h1>
            <p className={s.role}>
              {cn ? "品牌策划" : "Brand Strategy"}
              <i />
              {cn ? "网络运营" : "Operations"}
              <i />
              {cn ? "影像创作" : "Film & Photography"}
            </p>
            <p className={s.bio}>
              {cn ? (
                <>
                  从影像到文字，从品牌到运营。
                  <br />
                  我关心谁会停下，谁愿意参与，谁还会回来。
                </>
              ) : (
                "From a photograph to a campaign, I ask what makes people pause, take part and come back."
              )}
            </p>
            <div className={s.actions}>
              {embedded ? (
                <Link href="/projects">
                  {cn ? "浏览全部作品" : "All projects"} <Arrow angle={-45} size={18} />
                </Link>
              ) : (
                <a href="#projects">
                  {cn ? "浏览精选" : "Selected work"} <Arrow angle={90} size={19} />
                </a>
              )}
              <button
                className={s.reel}
                onClick={() => setPlaying("reel")}
                aria-haspopup="dialog"
                aria-label={cn ? "播放个人作品短片 · 48 秒" : "Play showreel · 48 seconds"}
              >
                <i>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                    <path d="M4 1 15 8 4 15Z" />
                  </svg>
                </i>
                {cn ? "作品短片" : "Showreel"}
                <small>00:48</small>
              </button>
            </div>
            <ToolStrip />
          </div>
          <div
            className={s.rail}
            aria-label={cn ? "旅途相册" : "Travel photographs"}
            role="group"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                cycle(e.key === "ArrowLeft" ? -1 : 1);
              }
            }}
          >
            <button
              className={s.caption}
              aria-label={
                (cn ? "看原片 · " : "View photograph · ") + (cn ? current.location : current.en.place)
              }
              aria-haspopup="dialog"
              onClick={() => album.open(index)}
            >
              <b aria-hidden>{String(index + 1).padStart(2, "0")}</b>
              <span aria-live="polite" aria-atomic="true">
                <span key={index}>{cn ? current.location : current.en.place}</span>
                <time>{current.date}</time>
              </span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5" />
                <circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" />
              </svg>
            </button>
            <a
              className={s.scroll}
              aria-label={cn ? "向下探索" : "Scroll down"}
              href={embedded ? "#featured" : "#projects"}
            >
              <Arrow angle={90} size={23} />
            </a>
            <div className={s.album}>
              <button aria-label={cn ? "上一张" : "Previous photo"} onClick={() => cycle(-1)}>
                <Arrow angle={180} size={19} />
              </button>
              <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
              <div className={s.track}>
                {photographs.map(({ id, location, en, image }, i) => (
                  <button
                    key={id}
                    aria-pressed={i === index}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                      e.preventDefault();
                      e.stopPropagation();
                      const next =
                        (i + (e.key === "ArrowRight" ? 1 : -1) + photographs.length) % photographs.length;
                      choose(next);
                      e.currentTarget.parentElement
                        ?.querySelectorAll("button")
                        [next].focus({ preventScroll: true });
                    }}
                    aria-label={(cn ? "查看照片 · " : "Show photo · ") + (cn ? location : en.place)}
                    onClick={() => choose(i)}
                  >
                    <i aria-hidden style={{ backgroundImage: "url(/portfolio/" + image + ".webp)" }} />
                    <span aria-hidden>{cn ? location : en.place}</span>
                  </button>
                ))}
              </div>
              <span aria-hidden>{String(photographs.length).padStart(2, "0")}</span>
              <button aria-label={cn ? "下一张" : "Next photo"} onClick={() => cycle(1)}>
                <Arrow size={19} />
              </button>
            </div>
          </div>
        </div>
      </section>
      {album.viewer}
      {playing === "reel" && <Showreel close={close} series={() => setPlaying("concept")} />}
      {playing === "concept" && <ConceptReel close={close} />}
    </>
  );
}
