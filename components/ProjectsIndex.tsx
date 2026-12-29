"use client";

import Link, { beforeRouteSnapshot, isDirectoryReturn } from "@/components/brand/BrandLink";
import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { CinemaButton, ProjectCinema, ThumbnailRail } from "./brand/ProjectCinema";
import { Arrow, BrandHeader, BrandFooter } from "./brand/Brand";
import { isJourneyViewport, layoutTop } from "@/lib/mobileJourney";
import { useMobileViewport } from "@/hooks/useMobileViewport";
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
  stories: copy("影像与写作", "Stories"),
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
  items, list, expanded, toggle, phone,
}: {
  phone: boolean;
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
        const grouped = phone && !!contents;
        const card = (
          <>
            <WorkCover project={p} />
            <div className={s.info + " " + b.approach}>
              <small className={s.client}>{p.title[language]} <i>/</i> {kind[language]}</small>
              <h3>{name[language]}</h3>
              <p>{p.text[language]}</p>
            </div>
            {!grouped && <div className={s.go} aria-hidden><Arrow angle={-45} size={23} /></div>}
          </>
        );
        const cardClass = s.card + " projects-gallery__card";
        return (
          <div key={p.id} className={s.entry}>
            <div className={s.pair} data-collection={grouped || undefined}>
              {grouped ? (
                <div className={cardClass}>{card}</div>
              ) : (
                <Link
                  id={p.id === "articles" ? "journal" : undefined}
                  href={"/projects/" + p.id}
                  prefetch={false}
                  className={cardClass}
                  style={{ animationDelay: i * 40 + "ms" }}
                >
                  {card}
                </Link>
              )}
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
                    {grouped && (
                      <Link href={"/projects/" + p.id} className={s.overview} prefetch={false}>
                        {cn ? "查看完整合集" : "View collection"} <Arrow size={16} />
                      </Link>
                    )}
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
    const source = history.state?.leoFeature || new URLSearchParams(location.search).get("selected");
    const index = selection.findIndex((item) => item.slug === source);
    if (index < 0) return;
    setActive(index);
    if (!mobile && location.hash === "#" + anchor) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(anchor)?.scrollIntoView({ block: "start", behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [anchor, mobile]);
  const item = selection[active];
  function remember(slug: string) {
    history.replaceState({ ...history.state, leoFeature: slug }, "", "/#" + anchor);
  }
  const { prints, change, swipe } = useSelectionMotion(active, selection.length, (index) => {
    setActive(index);
    if (mobile) history.replaceState({ ...history.state, leoFeature: selection[index].slug }, "");
  }, mobile);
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
        <div className={s.pickHead}>
          <h2 id="featured-title" className={b.pageTitle}>
            {cn ? "作品精选" : "Selected work"}
          </h2>
          <Link href="/projects" className={b.textLink}>
            {cn ? "全部作品" : "All work"} <Arrow angle={-45} size={16} />
          </Link>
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

type ReturnPoint = {
  filter: Filter;
  list: boolean;
  y: number;
  cinema?: string;
  directories: string[];
  href?: string;
  top?: number;
  width?: number;
};
const phoneKey = "leo-project-index-v1";

export function ProjectsIndex() {
  const { language } = useLanguage(), cn = language === "cn";
  const phone = useMobileViewport();
  const [filter, select] = useState<Filter>("all");
  const [list, setList] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  function toggle(id: string) {
    setExpanded((open) => {
      // Closing an earlier row while opening another would pull the target
      // out from under a phone user's finger.
      if (phone && !open.includes(id)) return [...open, id];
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

  // Use the browser entry for a history traversal and the one-time saved
  // position for the explicit return action. Measure a link, not the whole page.
  useLayoutEffect(() => {
    const compact = isJourneyViewport();
    const key = compact ? phoneKey : desktopKey;
    const requested = new URLSearchParams(location.search).get("group") as Filter;
    if (compact) setList(true);
    if (options.includes(requested)) select(requested);
    let saved: ReturnPoint | undefined;
    try {
      if (compact) saved = history.state?.leoWork;
      if (!saved && (!compact || isDirectoryReturn())) {
        saved = JSON.parse(sessionStorage.getItem(key) || "null");
      }
    } catch { return; }
    if (!saved || !options.includes(saved.filter) || location.hash ||
        (requested && requested !== saved.filter)) return;
    const point = saved;
    select(point.filter);
    setList(point.list);
    setExpanded(point.directories ?? []);
    if (point.cinema) {
      setCinema(projects.find(p => p.id === point.cinema &&
        (point.filter === "all" || p.type === point.filter)) ?? null);
    }
    const restore = () => {
      if (compact && !requested && point.filter !== "all") {
        history.replaceState({ ...history.state, leoWork: point }, "", "/projects?group=" + point.filter);
      }
      const row = point.href && Array.from(section.current?.querySelectorAll("a") || [])
        .find(a => a.getAttribute("href") === point.href && a.getClientRects().length);
      const y = row && point.top != null && !point.cinema
        ? layoutTop(row) - (point.width === innerWidth ? point.top : Math.max(118, Math.min(point.top, innerHeight / 2)))
        : point.y;
      window.scrollTo({ top: y, behavior: "instant" });
      try { sessionStorage.removeItem(key); } catch { /* The history entry is enough. */ }
    };
    if (beforeRouteSnapshot(restore)) return;
    const frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, []);
  const items = projects.filter((p) => filter === "all" || p.type === filter);
  const content = (
    <section
      ref={section}
      className={b.wrap + " " + s.work}
      id="projects"
      data-filter={filter}
      onClickCapture={(event) => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest("a");
        const href = link?.getAttribute("href");
        if (!link || (!href?.startsWith("/projects/") && !href?.startsWith("/cases/"))) return;
        const point: ReturnPoint = {
          filter, list, y: scrollY, cinema: cinema?.id, directories: expanded,
          href, top: layoutTop(link) - scrollY, width: innerWidth,
        };
        if (phone) history.replaceState({ ...history.state, leoWork: point }, "");
        try {
          sessionStorage.setItem(phone ? phoneKey : desktopKey, JSON.stringify(point));
        } catch { /* The history entry is enough. */ }
      }}
    >
      <header className={s.heading}>
        <div>
          <p className={b.eyebrow}>Work index</p>
          <h1 className={b.pageTitle}>{cn ? "项目作品" : "Projects"}</h1>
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
                if (phone) {
                  const url = new URL(location.href);
                  url.hash = "";
                  if (key === "all") url.searchParams.delete("group");
                  else url.searchParams.set("group", key);
                  history.replaceState({ ...history.state, leoWork: null }, "", url);
                }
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
            <div className={s.groupName} hidden={!phone && filter !== "all"}>
              <span>0{i + 1}</span>
              <h2>{label[language]}</h2>
              {cn && <small>{label.en}</small>}
            </div>
            <Cards phone={phone} items={group} list={list} expanded={expanded} toggle={toggle} />
          </section>
        );
      })}
      <Link href="/profile" className={s.next + " " + b.textLink}>
          {cn ? "了解我的经历" : "Read my profile"}
          <Arrow angle={-45} />
      </Link>
    </section>
  );
  return (
    <div className={b.frame}>
      <BrandHeader page="projects" />
      <main>{content}</main>
      <BrandFooter />
    </div>
  );
}
