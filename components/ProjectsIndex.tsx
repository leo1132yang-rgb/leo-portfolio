"use client";

import Link from "@/components/brand/BrandLink";
import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { CinemaButton, ProjectCinema, ThumbnailRail } from "./brand/ProjectCinema";
import { Arrow, BrandHeader, BrandFooter } from "./brand/Brand";
import { readJourney, rememberJourney, rememberProjectFilter } from "@/lib/mobileJourney";
import { featuredHref } from "@/hooks/useFeatured";
import reelChapters from "@/data/showreel.json";
import { featured, shelf } from "@/data/writing";
import { disciplines, portfolio as projects } from "@/data/portfolioProjects";
import b from "./brand/Brand.module.css";
import s from "./brand/Projects.module.css";

const copy = (cn: string, en: string) => ({ cn, en });
const filters = { all: copy("全部", "All"), ...disciplines };
const compact = {
  all: filters.all,
  brand: copy("品牌", "Brand"),
  design: copy("视觉", "Visual"),
  digital: copy("数字", "Digital"),
  stories: copy("影像", "Stories"),
};
type Filter = keyof typeof filters;
const options = Object.keys(filters) as Filter[];
type Project = (typeof projects)[number];
const desktopKey = "leo-work-return-v3";
function WorkCover({ project }: { project: Project }) {
  return (
    <div
      className={s.cover + " " + b.approach}
      data-art={"image" in project ? project.image : undefined}
      data-cover={project.id}
      aria-hidden="true"
    >
      {project.id === "poster-design" ? (
        <div className={s.posters}>
          {[18, 19, 21].map((n) => (
            <img
              key={n}
              src={"/projects/poster-design/thumbnails/event-ad-posters/" + n + "_event_ad_poster.jpg"}
              alt=""
              loading="lazy"
            />
          ))}
        </div>
      ) : (
        <img src={project.image} alt="" loading="lazy" decoding="async" />
      )}
      {project.id === "videos" && (
        <span className={s.play}>
          <svg width="20" viewBox="0 0 20 20">
            <path d="M5 1 19 10 5 19Z" fill="currentColor" />
          </svg>
        </span>
      )}
    </div>
  );
}

function Cards({ items, list = false }: { items: readonly Project[]; list?: boolean }) {
  const { language } = useLanguage();

  return (
    <div className={s.cards} data-layout={list ? "list" : "grid"} data-count={items.length}>
      {items.map((p, i) => (
        <Link
          key={p.id}
          id={p.id === "articles" ? "journal" : undefined}
          href={"/projects/" + p.id}
          prefetch={false}
          className={s.card + " projects-gallery__card"}
          aria-label={p.title[language]}
          style={{ animationDelay: i * 45 + "ms" }}
        >
          <WorkCover project={p} />
          <div className={s.info + " " + b.approach}>
            <h3>{p.title[language]}</h3>
            {"client" in p && <small className={s.client}>{p.client[language]}</small>}
            <p>{p.text[language]}</p>
          </div>
          <div className={s.go} aria-hidden>
            <Arrow angle={-45} size={23} />
          </div>
        </Link>
      ))}
    </div>
  );
}

// Homepage features are independent of the timed chapters of the film.
const selection = [
  ...reelChapters.filter((chapter) => chapter.slug !== "studio"),
  {
    slug: "wujian",
    title: copy("雾间", "Wujian"),
    credit: copy("概念品牌 · 视觉系统与内容运营", "Fictional brand · Identity & editorial"),
    text: copy(
      "从一只江西茶罐，到一封夹在盒底的信。拆开礼盒之后，什么会被留下？",
      "A tin of tea from Jiangxi, a letter at the bottom of the box. What stays after the gift is opened?",
    ),
    image: "/portfolio/studio/wujian.webp",
    href: "/projects/identity/wujian",
    link: copy("查看雾间的视觉系统", "Explore Wujian"),
  },
  {
    slug: "journal",
    title: copy(featured.title, featured.englishTitle),
    credit: copy("文学写作 · " + featured.genre.cn, "Writing · " + featured.genre.en),
    text: copy(featured.opening, featured.openingEn),
    image: featured.cover,
    href: shelf,
    link: copy("阅读《" + featured.title + "》", "Read in Chinese"),
  },
];

export function SelectedWork({ mobile = false }: { mobile?: boolean } = {}) {
  const anchor = mobile ? "featured" : "projects";
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { language } = useLanguage();
  const [active, setActive] = useState(0);
  useLayoutEffect(() => {
    const source = new URLSearchParams(location.search).get("selected") || history.state?.leoFeature;
    const index = selection.findIndex((item) => item.slug === source);
    if (index < 0) return;
    setActive(index);
    if (location.hash === "#" + anchor) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(anchor)?.scrollIntoView({ block: "start", behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [anchor]);
  const item = selection[active];
  function remember(slug: string) {
    history.replaceState({ ...history.state, leoFeature: slug }, "", "/#" + anchor);
  }
  if (mobile) {
    const cn = language === "cn";
    function cycle(step: number) {
      setActive((n) => (n + step + selection.length) % selection.length);
    }
    return (
      <section id={anchor} className={b.wrap + " " + s.picks} aria-labelledby="featured-title">
        <p className={b.eyebrow}>Selected work</p>
        <div className={s.pickHead}>
          <h2 id="featured-title" className={b.pageTitle}>
            {cn ? "作品精选" : "Selected work"}
          </h2>
          <a href="#projects" className={b.textLink}>
            {cn ? "全部项目" : "All work"} <Arrow angle={90} size={16} />
          </a>
        </div>
        <div
          onTouchStart={(e) => {
            const point = e.touches[0];
            touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            const from = touch.current;
            touch.current = null;
            if (!from) return;
            const dx = e.changedTouches[0].clientX - from.x;
            const dy = e.changedTouches[0].clientY - from.y;
            if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.4)) cycle(dx < 0 ? 1 : -1);
          }}
        >
          <Link
            className={s.pick}
            prefetch={false}
            href={featuredHref(item.href, item.slug)}
            aria-label={item.link[language]}
            onClick={() => remember(item.slug)}
          >
            <div className={s.print} data-art={item.image}>
              <small className={s.counter}>
                0{active + 1}　/　0{selection.length}
              </small>
              {selection.map((entry, i) => (
                <img
                  key={entry.slug}
                  src={entry.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  data-on={i === active}
                />
              ))}
            </div>
            <div className={s.caption} aria-live="polite" aria-atomic="true">
              <h3>
                {item.title[language]} <Arrow angle={-45} size={24} />
              </h3>
              <p>{item.credit[language]}</p>
              <p className={s.note} key={active}>
                {item.text[language]}
              </p>
            </div>
          </Link>
        </div>
        <ThumbnailRail
          featured
          frames={selection.map((entry) => ({ image: entry.image, title: entry.title[language] }))}
          index={active}
          select={setActive}
        />
      </section>
    );
  }
  return (
    <div className={s.selection}>
      <div className={s.index}>
        {selection.map((entry, i) => (
          <Link
            key={entry.slug}
            id={entry.slug === "journal" ? "journal" : undefined}
            href={featuredHref(entry.href, entry.slug)}
            onClick={() => remember(entry.slug)}
            prefetch={false}
            onKeyDown={(e) => {
              const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: selection.length - 1 }[e.key];
              if (to == null || e.altKey || e.ctrlKey || e.metaKey) return;
              e.preventDefault();
              e.currentTarget.parentElement
                ?.querySelectorAll("a")
                [(to + selection.length) % selection.length].focus();
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && i !== active) setActive(i);
            }}
            onFocus={() => setActive(i)}
            data-on={i === active}
          >
            <small>0{i + 1}</small>
            <img className={s.thumb} loading="lazy" decoding="async" alt="" src={entry.image} />
            <div>
              <h3>{entry.title[language]}</h3>
              <p>{entry.credit[language]}</p>
            </div>
            <Arrow angle={-45} size={26} />
          </Link>
        ))}
      </div>
      <Link
        className={s.preview}
        data-art={item.image}
        prefetch={false}
        href={featuredHref(item.href, item.slug)}
        onClick={() => remember(item.slug)}
        aria-label={item.link[language]}
      >
        {selection.map((entry, i) => (
          <img
            key={entry.slug}
            alt=""
            loading="lazy"
            decoding="async"
            src={entry.image}
            data-on={i === active}
          />
        ))}
        <small className={s.counter}>
          0{active + 1}　/　0{selection.length}
        </small>
        <span key={active}>
          <em>{item.title[language]}</em>
          {item.text[language]}
          <strong>
            {item.link[language]}
            <Arrow angle={-45} size={17} />
          </strong>
        </span>
      </Link>
    </div>
  );
}

export function ProjectsIndex({ embedded = false }: { embedded?: boolean } = {}) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const Title = embedded ? "h2" : "h1";
  const [filter, select] = useState<Filter>(() => {
    if (embedded && window.location.hash === "#journal") return "all";
    const last = embedded ? (readJourney()?.filter as Filter) : "all";
    return options.includes(last) ? last : "all";
  });
  const [list, setList] = useState(() => embedded && (readJourney()?.list ?? true));
  const [cinema, setCinema] = useState<Project | null>(null);
  const section = useRef<HTMLElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const change = useRef<{ anchor?: string; covers: Map<string, DOMRect>; tab: DOMRect } | null>(null);

  // Remember the visible project before a layout change. The sticky toolbar can
  // leave the viewport altogether when a long gallery becomes a single result.
  function beforeChange(layout: boolean) {
    const bar = toolbar.current!;
    const edge = bar.getBoundingClientRect().bottom;
    const covers = new Map<string, DOMRect>();
    let anchor: string | undefined;
    if (layout) {
      for (const cover of section.current!.querySelectorAll<HTMLElement>("[data-cover]")) {
        const rect = cover.getBoundingClientRect();
        if (rect.bottom < edge + 20 || rect.top >= innerHeight) continue;
        anchor ??= cover.dataset.cover;
        covers.set(cover.dataset.cover!, rect);
      }
    }
    change.current = {
      anchor,
      covers,
      tab: bar.querySelector("nav [aria-pressed=true]")!.getBoundingClientRect(),
    };
  }
  useLayoutEffect(() => {
    const last = change.current;
    const bar = toolbar.current;
    const root = section.current;
    if (!last || !bar || !root) return;
    change.current = null;
    const style = getComputedStyle(bar);
    const edge = parseFloat(style.top) + bar.offsetHeight + parseFloat(style.marginBottom);
    const first = root.querySelector<HTMLElement>("[data-discipline]")!;
    const target = last.anchor
      ? root.querySelector<HTMLElement>('[data-cover="' + last.anchor + '"]')?.parentElement
      : first;
    const delta = (target ?? first).getBoundingClientRect().top - edge;
    if (delta < -1 || (last.anchor && first.getBoundingClientRect().top < edge - 1)) {
      window.scrollBy({ top: delta, behavior: "instant" });
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tab = bar.querySelector("nav [aria-pressed=true]")!;
    const active = tab.getBoundingClientRect();
    if (active.left !== last.tab.left) {
      tab.querySelector("i")?.animate(
        [
          {
            transform:
              "translateX(" +
              (last.tab.left - active.left) +
              "px) scaleX(" +
              last.tab.width / active.width +
              ")",
          },
          { transform: "none" },
        ],
        { duration: 240, easing: "cubic-bezier(.2,.75,.26,1)" },
      );
    }
    if (!last.covers.size) return;
    for (const cover of root.querySelectorAll<HTMLElement>("[data-cover]")) {
      const from = last.covers.get(cover.dataset.cover!);
      if (!from) continue;
      const to = cover.getBoundingClientRect();
      if (to.top >= innerHeight || to.bottom < edge) continue;
      cover.animate(
        [
          {
            transform:
              "translate(" +
              (from.left - to.left) +
              "px," +
              (from.top - to.top) +
              "px) scale(" +
              from.width / to.width +
              "," +
              from.height / to.height +
              ")",
            opacity: 0.38,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 290, easing: "cubic-bezier(.18,.72,.24,1)" },
      );
    }
  }, [filter, list]);

  // The desktop back link and browser Back should both lead to the same selection.
  useLayoutEffect(() => {
    function restoreCinema(id: string, category: Filter) {
      const entry = projects.find((p) => p.id === id && (category === "all" || p.type === category));
      if (entry) setCinema(entry);
    }
    if (embedded) {
      const saved = readJourney();
      if (
        saved?.pending &&
        saved.chapter === "projects" &&
        saved.cinema &&
        (!location.hash || location.hash === "#projects" || history.state?.leoMobileJourneyReturn)
      )
        restoreCinema(saved.cinema, saved.filter as Filter);
      return;
    }
    if (window.matchMedia("(max-width: 767px)").matches) setList(true);
    try {
      const saved = JSON.parse(sessionStorage.getItem(desktopKey) || "null");
      if (!saved || !options.includes(saved.filter)) return;
      select(saved.filter);
      setList(saved.list);
      if (saved.cinema) restoreCinema(saved.cinema, saved.filter);
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        window.scrollTo({ top: saved.y, behavior: "instant" });
        try {
          sessionStorage.removeItem(desktopKey);
        } catch {}
      });
      return () => {
        cancelled = true;
      };
    } catch {
      /* Storage is optional. */
    }
  }, [embedded]);
  const items = projects.filter((p) => filter === "all" || p.type === filter);
  const content = (
    <section
      ref={section}
      className={b.wrap + " " + s.work}
      data-embedded={embedded}
      data-filter={filter}
      onClickCapture={(event) => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const href = (event.target as Element).closest("a")?.getAttribute("href");
        if (!href?.startsWith("/projects/")) return;
        if (embedded) rememberJourney("projects", filter, href, cinema?.id);
        else {
          // On phones the case back link opens the home chapter, even from a direct /projects visit.
          if (window.matchMedia("(max-width: 767px)").matches) rememberProjectFilter(filter);
          try {
            sessionStorage.setItem(
              desktopKey,
              JSON.stringify({ filter, list, y: scrollY, cinema: cinema?.id }),
            );
          } catch {}
        }
      }}
    >
      <header className={s.heading}>
        <div>
          <p className={b.eyebrow}>Work index</p>
          <Title className={b.pageTitle}>{cn ? "项目作品" : "Projects"}</Title>
        </div>
        <CinemaButton items={items} open={() => setCinema(items[0])} />
      </header>
      {cinema && items.includes(cinema) && (
        <ProjectCinema items={items} active={cinema} select={setCinema} close={() => setCinema(null)} />
      )}
      <div ref={toolbar} className={s.bar}>
        <nav
          className={s.filters + " projects-gallery__filters"}
          aria-label={cn ? "项目分类筛选" : "Project filters"}
        >
          {options.map((key) => (
            <button
              key={key}
              aria-label={filters[key][language]}
              aria-pressed={filter === key}
              onClick={() => {
                if (key === filter) return;
                beforeChange(false);
                select(key);
                if (embedded) rememberProjectFilter(key);
              }}
            >
              <i aria-hidden="true" />
              <span className={s.full}>{filters[key][language]}</span>
              <span className={s.short}>{compact[key][language]}</span>
              <sup aria-hidden>
                {key === "all" ? projects.length : projects.filter((p) => p.type === key).length}
              </sup>
            </button>
          ))}
        </nav>
        <div className={s.switcher}>
          {[false, true].map((isList) => (
            <button
              key={String(isList)}
              aria-pressed={isList === list}
              aria-label={isList ? (cn ? "列表视图" : "List view") : cn ? "画廊视图" : "Gallery view"}
              onClick={() => {
                if (isList === list) return;
                beforeChange(true);
                setList(isList);
              }}
            >
              <svg width="21" viewBox="0 0 24 24" aria-hidden>
                {isList ? (
                  <path d="M2 5h20M2 12h20M2 19h20" stroke="currentColor" strokeWidth="2" />
                ) : (
                  <path fill="currentColor" d="M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z" />
                )}
              </svg>
            </button>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">
        {cn ? "显示 " + items.length + " 项" : items.length + " projects"}
      </span>
      {Object.entries(disciplines).map(([key, label], i) => {
        const group = items.filter((entry) => entry.type === key);
        if (!group.length) return null;
        return (
          <section key={key} className={s.discipline} data-discipline={key} aria-label={label[language]}>
            <div className={s.groupName} hidden={filter !== "all"}>
              <span>0{i + 1}</span>
              <h2>{label[language]}</h2>
              {cn && <small>{label.en}</small>}
            </div>
            <Cards items={group} list={list} />
          </section>
        );
      })}
      {!embedded && (
        <Link href="/profile" className={s.next + " " + b.textLink}>
          {cn ? "了解我的经历" : "Read my profile"}
          <Arrow angle={-45} />
        </Link>
      )}
    </section>
  );
  return embedded ? (
    content
  ) : (
    <div className={b.frame}>
      <BrandHeader page="projects" />
      <main>{content}</main>
      <BrandFooter />
    </div>
  );
}
