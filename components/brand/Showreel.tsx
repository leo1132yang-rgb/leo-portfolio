"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import chapters from "@/data/showreel.json";
import { useLanguage } from "../LanguageProvider";
import { FilmLink } from "./FilmLink";
import { Arrow } from "./Brand";
import { Screening, number, useFilmAudio } from "./Work";
import s from "./Showreel.module.css";

const dir = "/portfolio/showreel/";
const chapterAt = (time: number) => chapters.reduce((index, entry, i) => (time >= entry.at ? i : index), 0);

export function Showreel({ close, series }: { close: () => void; series: () => void }) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const [index, select] = useState(0);
  const [wide, setWide] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  // Pick once when the visitor opens the dialog. Rotation must not restart playback.
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const video = useRef<HTMLVideoElement>(null);
  const active = chapters[index];
  const title = cn ? "李阳作品集" : "Leo Li · Selected Work";
  useFilmAudio();
  function jump(i: number) {
    const el = video.current;
    select(i);
    if (!el || failed) return;
    el.currentTime = chapters[i].at;
    el.play().catch(() => {
      /* Native controls remain available. */
    });
    if (el.getBoundingClientRect().top < 72) el.closest("dialog")?.scrollTo({ top: 0, behavior: "instant" });
  }
  function stop() {
    video.current?.pause();
    close();
  }
  return (
    <Screening
      label={cn ? "个人作品短片" : "Showreel"}
      onClose={stop}
      onKeyDown={(e) => {
        if (e.target === video.current || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          jump((index + (e.key === "ArrowRight" ? 1 : -1) + chapters.length) % chapters.length);
        }
      }}
    >
      <div className={s.reel} data-wide={wide}>
        <header className={s.heading}>
          <div>
            <span>Showreel　/　00:48</span>
            <h2>{title}</h2>
          </div>
          <button className={s.close} aria-label={cn ? "关闭视频" : "Close video"} onClick={stop}>
            ×
          </button>
          <FilmLink />
          <button
            type="button"
            className={s.wide}
            aria-pressed={wide}
            aria-label={cn ? "影院模式" : "Theater mode"}
            onClick={(e) => {
              setWide(!wide);
              e.currentTarget.closest("dialog")?.scrollTo({ top: 0, behavior: "instant" });
            }}
          >
            <svg
              width="21"
              height="18"
              viewBox="0 0 24 18"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
              aria-hidden="true"
            >
              <rect x="1.5" y="2.5" width="21" height="13" rx="1.5" />
              {wide && <path d="M15 3v12m2-8h3m-3 4h3" />}
            </svg>
            {wide ? (cn ? "显示章节" : "Show chapters") : cn ? "影院模式" : "Theater mode"}
          </button>
        </header>
        <div className={s.screen}>
          {failed ? (
            <p role="alert">
              {cn ? "暂时无法播放。" : "Playback unavailable. "}
              <a href={dir + "leo-li.mp4"}>{cn ? "打开原片" : "Open video file"}</a>
            </p>
          ) : (
            <video
              ref={video}
              aria-label={title}
              controls
              autoPlay
              playsInline
              poster={dir + "cover.webp"}
              onTimeUpdate={(e) => select(chapterAt(e.currentTarget.currentTime))}
              onPlay={() => setEnded(false)}
              onEnded={() => setEnded(true)}
              src={dir + (mobile ? "leo-li-720.mp4" : "leo-li.mp4")}
              onError={() => (mobile ? setMobile(false) : setFailed(true))}
            />
          )}
          {ended && (
            <button className={s.replay} onClick={() => jump(0)}>
              <img src={dir + "end.webp"} alt="" />
              <span>↺　{cn ? "再看一遍" : "Replay"}</span>
            </button>
          )}
        </div>
        <div className={s.caption}>
          <div key={active.slug}>
            <h3>
              <span>{number(index + 1)}</span>
              {active.credit[language]}
            </h3>
            <p>{active.text[language]}</p>
          </div>
        </div>
        <div className={s.menu} role="group" aria-label={cn ? "短片章节" : "Chapters"}>
          <div className={s.legend}>
            <span>{cn ? "跳至章节" : "Jump to chapter"}</span>
            <span>{cn ? "看完整项目" : "Full project"}</span>
          </div>
          {chapters.map((item, i) => (
            <div className={s.row} data-active={index === i} key={item.slug}>
              <button
                onClick={() => jump(i)}
                aria-current={index === i ? "step" : undefined}
                aria-label={(cn ? "跳至 · " : "Jump to · ") + item.title[language]}
              >
                <img alt="" src={dir + item.slug + ".webp"} />
                <span>
                  <time>00:{number(item.at)}</time>
                  {item.title[language]}
                </span>
              </button>
              <Link
                href={item.href}
                prefetch={false}
                aria-label={item.link[language]}
                title={item.link[language]}
                onNavigate={stop}
              >
                <Arrow angle={-45} size={19} />
              </Link>
            </div>
          ))}
          <button
            className={s.series}
            onClick={() => {
              video.current?.pause();
              series();
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M3 2 13 8 3 14Z" />
            </svg>
            {cn ? "商业概念片 · 四片连播" : "Play all four concept films"}
          </button>
        </div>
      </div>
    </Screening>
  );
}
