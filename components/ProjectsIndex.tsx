"use client";

import Link from "@/components/brand/BrandLink";
import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { CinemaButton, ProjectCinema, ThumbnailRail } from "./brand/ProjectCinema";
import { Arrow, BrandHeader, BrandFooter } from "./brand/Brand";
import { finishJourneyReturn, isJourneyViewport, readJourney, rememberJourney, rememberProjectFilter } from "@/lib/mobileJourney";
import { featuredHref } from "@/hooks/useFeatured";
import { useSelectionMotion } from "./brand/useSelectionMotion";
import { catalogue } from "@/data/workCatalogue";
import { selection } from "@/data/selectedWork";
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

function toolbarBottom(anchor: HTMLElement) {
  return anchor.closest("section[data-discipline]")?.parentElement
    ?.querySelector("." + s.bar)?.getBoundingClientRect().bottom ?? 0;
}

function Cards({
  items, list, expanded, toggle,
}: {
  items: readonly Project[];
  list: boolean;
  expanded: string[];
  toggle: (id: string) => void;
}) {
  const { language } = useLanguage();
  const cn = language === "cn";
  return (
    <div className={s.cards} data-layout={list ? "list" : "grid"} data-count={items.length}>
      {items.map((p, i) => {
        const { name, kind, contents } = catalogue[p.id];
        const open = expanded.includes(p.id);
        const panel = "contents-" + p.id;
        return (
          <div key={p.id} className={s.entry}>
            <div className={s.pair}>
              <Link
                id={p.id === "articles" ? "journal" : undefined}
                href={"/projects/" + p.id}
                prefetch={false}
                className={s.card + " projects-gallery__card"}
                style={{ animationDelay: i * 40 + "ms" }}
              >
                <WorkCover project={p} />
                <div className={s.info + " " + b.approach}>
                  <small className={s.client}>{p.title[language]} <i>/</i> {kind[language]}</small>
                  <h3>{name[language]}</h3>
                  <p>{p.text[language]}</p>
                </div>
                <div className={s.go} aria-hidden><Arrow angle={-45} size={23} /></div>
              </Link>
              {contents && (
                <button
                  type="button"
                  className={s.openIndex}
                  aria-label={name[language] + (cn ? " · 目录" : " · Contents")}
                  aria-controls={panel}
                  aria-expanded={open}
                  onClick={(e) => {
                    // Animate only a deliberate toggle. Restoring a directory must not move its link.
                    e.currentTarget.closest("[data-layout]")?.setAttribute("data-turned", "");
                    toggle(p.id);
                    if (!open) {
                      const anchor = e.currentTarget;
                      requestAnimationFrame(() => {
                        const drawer = document.getElementById(panel);
                        if (!drawer || drawer.getBoundingClientRect().bottom < innerHeight - 16) return;
                        const space = anchor.getBoundingClientRect().top - (toolbarBottom(anchor) + 10);
                        const distance = Math.min(space, drawer.getBoundingClientRect().bottom + 20 - innerHeight);
                        if (distance <= 0) return;
                        window.scrollBy({
                          top: distance,
                          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                        });
                      });
                    }
                  }}
                >
                  <span>{open ? (cn ? "收起" : "Close") : (cn ? "目录" : "Index")}</span>
                  <b>{contents.length}{cn ? " 项" : ""}</b>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" aria-hidden>
                    <path d="m2 5 5 5 5-5" strokeWidth="1.5" />
                  </svg>
                </button>
              )}
            </div>
            {contents && (
              <div className={s.drawer} data-open={open} inert={!open}>
                <div>
                  <nav id={panel} className={s.contents} aria-label={name[language]}>
                    <header>
                      <span>{p.title[language]}</span>
                      <span>{name[language]}</span>
                    </header>
                    {contents.map((entry, n) => {
                      const [path, hash] = entry.href.split("#");
                      return (
                        <Link
                          key={entry.href}
                          href={path + "?from=directory" + (hash ? "#" + hash : "")}
                          prefetch={false}
                        >
                          <small>0{n + 1}</small>
                          {entry.title[language]}
                          <Arrow angle={-45} size={16} />
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SelectedWork({ mobile = false }: { mobile?: boolean } = {}) {
  const anchor = mobile ? "featured" : "projects";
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
  const { prints, change, swipe } = useSelectionMotion(active, selection.length, setActive, mobile);
  const photographs = (
    <div className={s.prints} ref={prints}>
      {selection.map((entry, i) => (
        <img
          key={entry.slug}
          src={entry.image}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
          data-on={i === active}
          data-side={i === (active + 1) % selection.length ? "next"
            : (i + 1) % selection.length === active ? "previous" : undefined}
        />
      ))}
    </div>
  );
  if (mobile) {
    const cn = language === "cn";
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
        <div {...swipe}>
          <Link
            draggable={false}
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
              {photographs}
            </div>
            <div key={item.slug} className={s.caption} aria-live="polite" aria-atomic="true">
              <h3>
                {item.title[language]} <Arrow angle={-45} size={24} />
              </h3>
              <p>{item.credit[language]}</p>
              <p className={s.note}>
                {item.text[language]}
              </p>
            </div>
          </Link>
        </div>
        <ThumbnailRail
          featured
          frames={selection.map((entry) => ({ image: entry.image, title: entry.title[language] }))}
          index={active}
          select={change}
        />
      </section>
    );
  }
  return (
    <div className={s.selection} data-selection="">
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
            onPointerMove={(e) => {
              // Scrolling the list under a resting pointer must not switch the selected work.
              if (e.pointerType === "mouse" && i !== active) change(i);
            }}
            onFocus={() => change(i)}
            data-on={i === active}
          >
            <small>0{i + 1}</small>
            <img className={s.thumb} data-art={entry.image} loading="lazy" decoding="async" alt="" src={entry.image} />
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
        data-print=""
        data-art={item.image}
        prefetch={false}
        href={featuredHref(item.href, item.slug)}
        onClick={() => remember(item.slug)}
        aria-label={item.link[language]}
      >
        {photographs}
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
  const [expanded, setExpanded] = useState<string[]>(() => {
    const state = embedded ? readJourney() : null;
    return state?.chapter === "projects" && state.pending ? state.directories ?? [] : [];
  });
  function toggle(id: string) {
    setExpanded((open) => {
      if (open.includes(id)) return open.filter((key) => key !== id);
      const type = projects.find((p) => p.id === id)?.type;
      const peers = projects.filter((p) => p.type === type);
      return [...open.filter((key) => !peers.some((p) => p.id === key)), id];
    });
  }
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
    // Browser Back from a direct phone visit returns to /projects, outside MobileJourney.
    const phone = isJourneyViewport();
    if (phone) setList(true);
    try {
      const previous = phone && history.state?.leoMobileJourneyReturn ? readJourney() : null;
      const saved = phone ? previous : JSON.parse(sessionStorage.getItem(desktopKey) || "null");
      if (phone && (!previous?.pending || previous.chapter !== "projects")) return;
      if (!saved || !options.includes(saved.filter)) return;
      select(saved.filter);
      setList(saved.list);
      setExpanded(saved.directories ?? []);
      if (saved.cinema) restoreCinema(saved.cinema, saved.filter);
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        window.scrollTo({ top: saved.y, behavior: "instant" });
        if (previous) return finishJourneyReturn(previous);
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
        if (!href?.startsWith("/projects/") && !href?.startsWith("/cases/")) return;
        if (embedded) rememberJourney("projects", filter, href, cinema?.id, expanded);
        else {
          // On phones the case back link opens the home chapter, even from a direct /projects visit.
          if (isJourneyViewport()) {
            rememberJourney("projects", filter, href, cinema?.id, expanded);
            return;
          }
          try {
            sessionStorage.setItem(
              desktopKey,
              JSON.stringify({ filter, list, y: scrollY, cinema: cinema?.id, directories: expanded }),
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
            <Cards items={group} list={list} expanded={expanded} toggle={toggle} />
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
