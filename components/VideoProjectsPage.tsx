"use client";
import Link from "@/components/brand/BrandLink";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { relatedHref, relatedReturn } from "@/data/readingPaths";
import { useWorkEntry } from "@/hooks/useFeatured";
import { films, conceptFilms, groups, type FilmGroup, type Film } from "@/data/films";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { WorkPage, Screening, number, useFilmAudio } from "./brand/Work";
import { FilmLink } from "./brand/FilmLink";
import a from "./brand/Work.module.css";
import b from "./brand/Brand.module.css";
import s from "./brand/Films.module.css";

function Play() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6.5 3.6 21 12 6.5 20.4Z" />
    </svg>
  );
}
function FilmStill({ item, eager }: { item: Film; eager: boolean }) {
  return (
    <span className={s.still} data-art={item.cover}>
      <img src={item.cover} loading={eager ? "eager" : "lazy"} alt="" />
      <span className={s.play}>
        <Play />
      </span>
      <span className={s.runtime}>{clock(item.duration)}</span>
    </span>
  );
}

export function CommercialFilmPage() {
  const cn = useLanguage().language === "cn";
  return (
    <WorkPage
      id="videos"
      title={cn ? "商业概念片" : "Concept films"}
      section="Commercial films"
      intro={
        cn
          ? "从江西山水里的绿盖润田，到香水、腕表和气泡饮。四支非委托概念广告，结合实拍素材、AI 辅助三维动画与原创配乐。"
          : "Runtian against the hills of Jiangxi, a fragrance, a watch and a sparkling drink. Four independent films combining live action, AI-assisted 3D animation and original scores."
      }
    >
      <FilmLibrary standalone />
    </WorkPage>
  );
}
export function VideoProjectsPage() {
  const cn = useLanguage().language === "cn";
  return (
    <WorkPage
      id="videos"
      intro={
        cn
          ? "从一顶明代翟冠的复原，到东龙洲的海浪。这里收录了我参与的品牌项目、概念广告，以及工作现场和旅途中的记录。"
          : "From a Ming dynasty crown to the waves off Tung Lung Chau. Brand work, independent ads and films made with colleagues and on the road."
      }
    >
      <FilmLibrary />
    </WorkPage>
  );
}
const order = Object.keys(groups) as FilmGroup[];
type Filter = FilmGroup | "all";
const filters: Filter[] = ["all", ...order];
const shortFilmNames: Record<Filter, { cn: string; en: string }> = {
  all: { cn: "全部", en: "All" },
  commercial: { cn: "品牌", en: "Brand" },
  concept: { cn: "广告", en: "Ads" },
  event: { cn: "庆典", en: "Events" },
  team: { cn: "团队", en: "Team" },
  personal: { cn: "旅行", en: "Travel" },
};
const clock = (seconds: number) => number(Math.floor(seconds / 60)) + ":" + number(seconds % 60);
function FilmLibrary({ standalone = false }: { standalone?: boolean }) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const { home, method, via, suffix } = useWorkEntry();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(standalone ? "concept" : "all");
  const [playing, play] = useState<{ group: FilmGroup; index: number; sequence: boolean } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const categories = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = categories.current;
    const current = row?.querySelector<HTMLButtonElement>("[aria-pressed=true]");
    if (!row || !current || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({
      left: current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [filter, language]);
  const returnToTop = useRef(false);
  // The native dialog can move the underlying page while a filtered list settles.
  const watchPosition = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (playing || watchPosition.current === null) return;
    window.scrollTo({ top: watchPosition.current, behavior: "instant" });
    watchPosition.current = null;
  }, [playing]);
  useLayoutEffect(() => {
    if (returnToTop.current) {
      list.current?.scrollIntoView({ behavior: "instant", block: "start" });
      returnToTop.current = false;
    }
  }, [filter]);
  const collection = standalone ? conceptFilms(language) : films(language);
  const playlist = (group: FilmGroup) => collection.filter((item) => item.group === group);
  useEffect(() => {
    if (standalone) return;
    const sync = () => {
      const hash = location.hash.slice(1);
      if (hash.startsWith("film-")) {
        // The URL and the order in a series are the same for both languages.
        const all = films("cn");
        const film = all.find((item) => "film-" + item.slug === hash);
        if (film) {
          const group = film.group;
          const index = all.filter((item) => item.group === group).indexOf(film);
          setFilter(group);
          play({ group, index, sequence: false });
          return;
        }
      }
      play(null);
      setFilter(filters.find((key) => key === hash) ?? "all");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [standalone]);
  function dismiss() {
    const source = relatedReturn(via);
    if (source && location.hash.startsWith("#film-")) {
      router.replace(source.href + suffix + (via === "dinner" ? "#dinner-film" : "#related"));
      return;
    }
    if ((home || method) && location.hash.startsWith("#film-")) {
      router.replace(home || method);
      return;
    }
    if (playing && location.hash.startsWith("#film-")) {
      history.replaceState(history.state, "", location.pathname + location.search + "#" + playing.group);
      const button = list.current?.querySelector<HTMLButtonElement>(
        '[data-film="' + playlist(playing.group)[playing.index].slug + '"]',
      );
      requestAnimationFrame(() => {
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({ block: "center", behavior: "instant" });
      });
    }
    play(null);
  }
  function choose(key: Filter) {
    if (key === filter) return;
    returnToTop.current = !!list.current && list.current.getBoundingClientRect().top <= 100;
    setFilter(key);
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search + (key === "all" ? "" : "#" + key),
    );
  }
  return (
    <div ref={list} style={{ scrollMarginTop: "var(--nav)" }}>
      {!standalone && (
        <div
          ref={categories}
          role="group"
          aria-label={cn ? "影片分类" : "Film categories"}
          className={s.filters}
        >
          {filters.map((key) => {
            const label = key === "all" ? (cn ? "全部" : "All") : groups[key][language];
            return (
              <button key={key} aria-pressed={key === filter} aria-label={label} onClick={() => choose(key)}>
                <span className={s.longName}>{label}</span>
                <span className={s.shortName}>{shortFilmNames[key][language]}</span>
                <sup>{key === "all" ? collection.length : playlist(key).length}</sup>
              </button>
            );
          })}
        </div>
      )}
      {order
        .filter((group) => filter === "all" || filter === group)
        .map((group) => {
          const items = playlist(group),
            concept = group === "concept";
          const total = items.reduce((t, f) => t + f.duration, 0);
          const open = (index: number, sequence = false) => {
            watchPosition.current = window.scrollY;
            play({ index, group, sequence });
          };
          return (
            <section
              key={filter + group}
              data-series={group}
              className={s.collection + " " + b.reveal}
              data-standalone={standalone}
              aria-label={groups[group][language]}
            >
              <div className={s.collectionTop}>
                {standalone ? (
                  <span className={b.eyebrow}>{items.length} films　/　1080p</span>
                ) : (
                  <h2>
                    <small>{number(order.indexOf(group) + 1)}</small>
                    {concept ? (
                      <Link href={"/projects/videos/commercial" + suffix}>
                        {groups[group][language]}
                        <Arrow angle={-45} size={19} />
                      </Link>
                    ) : (
                      groups[group][language]
                    )}
                  </h2>
                )}
                <button onClick={() => open(0, true)}>
                  <Play />
                  {cn ? (concept ? "四片连播" : "本组连播") : "Play series"}
                  <span>{clock(total)}</span>
                </button>
              </div>
              <div className={concept ? s.concepts : s.grid}>
                {items.map((item, i) => (
                  <button
                    key={item.video}
                    className={s.film}
                    data-film={item.slug}
                    id={"still-" + item.slug}
                    aria-label={(cn ? "播放 · " : "Play · ") + item.title}
                    onClick={() => open(i)}
                  >
                    <FilmStill item={item} eager={i === 0 || group === "commercial" || standalone} />
                    {item.slug === "runtian" ? (
                      <span className={s.featureCopy}>
                        <span className={b.eyebrow}>
                          {cn ? "江西　/　非委托创作" : "Jiangxi　/　Independent study"}
                        </span>
                        <span className={s.featureName}>{item.title}</span>
                        <span className={s.featureLine}>{item.projectName}</span>
                        <span className={s.excerpt}>{item.summary}</span>
                        <span className={s.featureFrames} aria-hidden>
                          {item.shots
                            ?.slice(1, 4)
                            .map((shot) => <img key={shot.time} src={shot.still} alt="" loading="lazy" />)}
                        </span>
                      </span>
                    ) : concept ? (
                      <>
                        <span className={s.filmTitle}>
                          {item.title}
                          <span>{item.projectName}</span>
                        </span>
                        {standalone && <span className={s.excerpt}>{item.summary}</span>}
                      </>
                    ) : (
                      <span className={s.info}>
                        <span className={a.title}>{item.title}</span>
                        <span className={s.excerpt}>{item.role || item.summary}</span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {concept && !standalone && (
                <p className={s.notice}>
                  {cn
                    ? "非委托概念广告　/　AI 辅助三维动画与原创配乐"
                    : "Independent concepts　/　AI-assisted 3D animation and original scores"}
                </p>
              )}
            </section>
          );
        })}
      {playing && (
        <Player
          items={playlist(playing.group)}
          index={playing.index}
          select={(index) => {
            if (location.hash.startsWith("#film-")) {
              history.replaceState(history.state, "", "#film-" + playlist(playing.group)[index].slug);
            }
            play({ ...playing, index });
          }}
          close={dismiss}
          sequence={playing.sequence}
        />
      )}
    </div>
  );
}
export function ConceptReel({ close }: { close: () => void }) {
  const { language } = useLanguage();
  const [index, select] = useState(0);
  return <Player items={conceptFilms(language)} index={index} select={select} close={close} sequence />;
}

export function WuwangFilm({
  slug,
  start,
  close,
  onPosition,
}: {
  slug: "zhai-crown" | "luanfeng";
  onPosition?: (seconds: number) => void;
  start: number;
  close: () => void;
}) {
  const { language } = useLanguage();
  const film = films(language).find((item) => item.slug === slug)!;
  return <Player items={[film]} index={0} start={start} onPosition={onPosition} close={close} />;
}

function Player({
  items,
  index,
  select,
  close,
  sequence = false,
  start = 0,
  onPosition,
}: {
  onPosition?: (seconds: number) => void;
  items: Film[];
  index: number;
  select?: (n: number) => void;
  start?: number;
  close: () => void;
  sequence?: boolean;
}) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const top = useRef<HTMLDivElement>(null);
  const film = items[index];
  const video = useRef<HTMLVideoElement>(null);
  const [playhead, setPlayhead] = useState(start);
  const crown = film.slug === "zhai-crown";
  const { suffix, via } = useWorkEntry();
  const caseLink = (href: string) => relatedHref(href, "clip-" + film.slug, suffix);
  const [ended, setEnded] = useState(false);
  function seek(time: number) {
    const el = video.current;
    if (!el) return;
    el.currentTime = time;
    setEnded(false);
    el.play().catch(() => {
      /* Native controls remain available. */
    });
    top.current?.closest("dialog")?.scrollTo({ top: 0, behavior: "instant" });
  }
  const [failed, setFailed] = useState(false);
  useFilmAudio();
  const step = (d: number) => {
    if (!select) return;
    video.current?.pause();
    setPlayhead(0);
    setEnded(false);
    setFailed(false);
    top.current?.closest("dialog")?.scrollTo({ top: 0, behavior: "instant" });
    select((index + d + items.length) % items.length);
  };
  return (
    <Screening
      restorePosition={!select}
      label={cn ? "视频放映" : "Film player"}
      onClose={close}
      onKeyDown={(e) => {
        if (!select || e.target instanceof HTMLVideoElement) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div ref={top} className={s.theater} data-crown={crown || undefined}>
        <div className={a.tools + " " + s.toolbar}>
          <span>
            {crown && !select ? film.title : groups[film.group][language]}{" "}
            {sequence && (cn ? "连播 " : "Series ")}
            <strong className={s.counter}>
              {crown && !select ? clock(film.duration) : number(index + 1) + " / " + number(items.length)}
            </strong>
          </span>
          {select && (
            <>
              <button onClick={() => step(-1)} aria-label={cn ? "上一部" : "Previous film"}>
                <Arrow angle={180} />
              </button>
              <button onClick={() => step(1)} aria-label={cn ? "下一部" : "Next film"}>
                <Arrow />
              </button>
            </>
          )}
          <button aria-label={cn ? "关闭视频" : "Close video"} onClick={close}>
            ×
          </button>
        </div>
        <div className={s.player} key={film.video}>
          {failed ? (
            <p role="alert">
              {cn ? "暂时无法播放此视频。" : "This video is unavailable."}{" "}
              <a href={film.video}>{cn ? "打开原片" : "Open video file"}</a>
            </p>
          ) : (
            <video
              key={film.video}
              ref={video}
              autoPlay
              onLoadedMetadata={
                start
                  ? (e) => {
                      e.currentTarget.currentTime = start;
                    }
                  : undefined
              }
              onSeeked={onPosition ? (e) => onPosition(e.currentTarget.currentTime) : undefined}
              onTimeUpdate={
                film.shots
                  ? (e) => {
                      setPlayhead(e.currentTarget.currentTime);
                      onPosition?.(e.currentTarget.currentTime);
                    }
                  : undefined
              }
              onEnded={() => {
                if (sequence && index + 1 < items.length) step(1);
                else setEnded(true);
              }}
              onPlay={() => setEnded(false)}
              controls
              playsInline
              src={film.video}
              poster={film.cover}
              aria-label={film.title}
              onError={() => setFailed(true)}
            />
          )}
        </div>
        <div key={film.title} className={s.notes} aria-live="polite">
          <small>
            {crown
              ? cn
                ? "吾往国风首饰　/　品牌纪录片"
                : "Wuwang Jewellery　/　Documentary"
              : groups[film.group][language] + (film.projectName ? "　/　" + film.projectName : "")}
          </small>
          <div className={s.filmHeading}>
            <h2>{film.title}</h2>
            <FilmLink slug={film.slug} />
          </div>
          {film.shots && !failed && (
            <div className={s.chapters}>
              <div className={s.chapterTitle}>
                <span>
                  {film.group === "concept"
                    ? cn
                      ? "跳转到镜头"
                      : "Jump to shot"
                    : cn
                      ? "跳转到章节"
                      : "Jump to chapter"}
                </span>
                {ended && (
                  <button onClick={() => (sequence ? step(-index) : seek(0))}>
                    {sequence ? (cn ? "重播系列" : "Replay series") : cn ? "再看一遍" : "Replay"}
                  </button>
                )}
              </div>
              <div
                className={s.strip}
                role="group"
                aria-label={
                  film.group === "concept" ? (cn ? "镜头目录" : "Shot list") : cn ? "章节目录" : "Chapters"
                }
              >
                {film.shots.map((shot, i, all) => (
                  <button
                    key={shot.time}
                    onClick={() => seek(shot.time)}
                    aria-current={
                      playhead >= shot.time && playhead < (all[i + 1]?.time ?? Infinity) ? "step" : undefined
                    }
                  >
                    <img src={shot.still} alt="" />
                    <span>
                      <time>{clock(Math.floor(shot.time))}</time>
                      {shot.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {!film.shots && ended && (
            <button className={b.textLink} onClick={() => (sequence ? step(-index) : seek(0))}>
              {sequence ? (cn ? "重播系列" : "Replay series") : cn ? "再看一遍" : "Replay"}
            </button>
          )}
          {film.role && (
            <p>
              {crown ? (cn ? "我的工作" : "My role") : film.type}　·　{film.role}
            </p>
          )}
          <p>{film.summary}</p>
          {select && crown && (
            <Link className={b.textLink} href={caseLink("/projects/brand-strategy/zhai-crown")}>
              {cn ? "进入翟冠复原数字展览" : "Explore the crown exhibition"} <Arrow size={16} />
            </Link>
          )}
          {select && film.slug === "luanfeng" && (
            <Link className={b.textLink} href={caseLink("/projects/brand-strategy/luanfeng#series-film")}>
              {cn ? "查看系列策略与剧本" : "Explore the strategy and script"} <Arrow size={16} />
            </Link>
          )}
          {select && (film.slug === "champ-dinner" || film.slug === "annual-dinner") && (
            <Link className={b.textLink} href={via === "dinner" ? "/cases/annual-dinner" + suffix + "#dinner-photos" : caseLink("/cases/annual-dinner")}>
              {cn ? "查看年会物料与现场照片" : "View the event materials and photos"} <Arrow size={16} />
            </Link>
          )}
          {film.sections.map((section) => (
            <details key={section.title}>
              <summary>{section.title}</summary>
              {section.paragraphs.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </details>
          ))}
        </div>
        {select && (
          <div className={s.queue} role="group" aria-label={cn ? "本组片单" : "In this series"}>
            {items.map((item, i) => (
              <button
                key={item.video}
                aria-current={index === i}
                onClick={() => (i === index ? seek(0) : step(i - index))}
              >
                <img src={item.cover} alt="" loading="lazy" />
                <span>{item.title}</span>
                <time>{clock(item.duration)}</time>
              </button>
            ))}
          </div>
        )}
      </div>
    </Screening>
  );
}
