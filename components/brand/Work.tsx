"use client";
import Link from "@/components/brand/BrandLink";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent,
  type KeyboardEventHandler,
} from "react";
import { eventIndex, type EventSlug } from "@/data/eventIndex";
import { relatedHref, relatedReturn, relatedWorks } from "@/data/readingPaths";
import { selection } from "@/data/selectedWork";
import { catalogue } from "@/data/workCatalogue";
import { featuredHref, useWorkEntry } from "@/hooks/useFeatured";
import { disciplines, portfolio as projects } from "@/data/portfolioProjects";
import { useLanguage } from "../LanguageProvider";
import { Arrow, BrandFooter, BrandHeader } from "./Brand";
import b from "./Brand.module.css";
import s from "./Work.module.css";
import { CaseBrief } from "./CaseBrief";
import { WorkFinder } from "./WorkFinder";

export const number = (n: number) => String(n).padStart(2, "0");

type WorkProps = {
  id: (typeof projects)[number]["id"];
  title?: string;
  intro?: string;
  section?: string;
  eyebrow?: string;
  event?: EventSlug;
  series?: {
    current: string;
    entries: { title: { cn: string; en: string }; href: string; image: string }[];
  };
  children: ReactNode;
};

export function WorkPage({ id, title, intro, section, eyebrow, event, series, children }: WorkProps) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const wuwangCase = id === "brand-strategy" && !!series;
  const project = projects.find((p) => p.id === id)!;
  const { home, profile, method, via, directory, slug, suffix, catalogueHref } = useWorkEntry();
  const position = selection.findIndex((item) => item.slug === slug);
  const following = position >= 0 ? selection[position + 1] : undefined;
  const nested = section && !series && !event;
  const origin = nested ? "" : home || method || profile;
  const items =
    series?.entries ??
    (event
      ? eventIndex.map((item) => ({
          href: "/cases/" + item.slug,
          title: item.type === "live" ? item.title : item.name,
          image: item.image as string,
        }))
      : projects
          .filter((item) => item.type === project.type)
          .map((item) => ({
            href: "/projects/" + item.id,
            title: catalogue[item.id].name,
            image:
              "image" in item
                ? item.image
                : "/projects/poster-design/thumbnails/event-ad-posters/19_event_ad_poster.jpg",
          })));
  const target = series?.current ?? (event ? "/cases/" + event : "/projects/" + id);
  const index = items.findIndex((item) => item.href === target);
  const next = items[(index + 1) % items.length],
    previous = items[(index + items.length - 1) % items.length];
  const caseKey = wuwangCase ? target.split("/").pop()! : event || id;
  const scopeName = series || event || section ? project.title[language] : disciplines[project.type][language];
  const source = relatedReturn(via);
  const clip = via?.match(/^clip-(luanfeng|zhai-crown|champ-dinner|annual-dinner)$/)?.[1];
  const related = nested ? [] : relatedWorks(target, wuwangCase || origin ? "" : next.href);
  const eventList = "/projects/brand-events#case-" + event;
  let backHref = catalogueHref;
  let back = cn ? "返回项目作品" : "Back to Work";
  if (clip && (wuwangCase || event === "annual-dinner")) {
    backHref = "/projects/videos" + suffix + "#still-" + clip;
    back = cn ? "返回视频项目" : "Back to films";
  } else if (source && !nested) {
    backHref = source.href + suffix + (via === "dinner" && id === "videos" ? "#dinner-film" : "#related");
    back = (cn ? "返回" : "Back to ") + source.title[language];
  } else if (origin) {
    backHref = origin;
    if (method) back = cn ? "返回工作手记" : "Back to notes";
    else if (profile) back = cn ? "返回个人履历" : "Back to profile";
    else back = cn ? "返回首页精选" : "Back to selected work";
  } else if (!directory && event) {
    backHref = eventList;
    back = cn ? "全部活动" : "All events";
  } else if (!directory && (series || section)) {
    backHref = "/projects/" + id + (series ? (wuwangCase ? "#case-" : "#") + target.split("/").pop() : suffix);
    back = (cn ? "返回" : "Back to ") + (wuwangCase ? catalogue[id].name : project.title)[language];
  }
  const sibling = (href: string) => (directory ? href + "?from=directory" : href);
  return (
    <div className={b.frame + " " + s.spread}>
      <BrandHeader
        page="projects"
        trail={{
          href: backHref,
          label: back,
          title: title ?? project.title[language],
          art: items[index].image,
        }}
        phoneTools={
          origin ? (
            <Link className={s.phoneIndex} href={event ? eventList : series ? "/projects/" + id : catalogueHref}>
              {event || series ? (cn ? "看合集" : "Series") : (cn ? "全部作品" : "All work")}
            </Link>
          ) : (
            <div className={s.phoneIndex}>
              <WorkFinder scope={series ? "studio" : event ? "events" : "projects"}
                current={items[index].href} directory={directory}>
                <span>{cn ? "同组" : "Group"} {index + 1}/{items.length}</span>
              </WorkFinder>
            </div>
          )
        }
      />
      <main className={b.wrap + " " + s.work}>
        <header className={s.heading} data-feature={wuwangCase || undefined}>
          <div className={s.light} aria-hidden>
            <img alt="" fetchPriority="low" src={items[index].image} />
          </div>
          <div className={s.bar}>
            <Link href={backHref} data-return-art={items[index].image} data-turn="back">
              <Arrow angle={180} size={17} />
              {back}
            </Link>
            {origin ? (
              <Link href={event ? eventList : series ? "/projects/" + id : catalogueHref}>
                {event
                  ? cn
                    ? "全部活动"
                    : "All events"
                  : series
                    ? project.title[language]
                    : cn
                      ? "全部项目"
                      : "All projects"}
                <Arrow angle={-45} size={16} />
              </Link>
            ) : (
              <nav
                className={s.pager}
                aria-label={event ? (cn ? "切换活动" : "Browse events") : cn ? "切换项目" : "Browse projects"}
              >
                <span className={s.scope}>{scopeName}</span>
                {items.length > 2 && <Link
                  href={sibling(previous.href)}
                  data-turn="previous"
                  prefetch={false}
                  aria-label={
                    (event
                      ? cn
                        ? "上一个活动 · "
                        : "Previous event · "
                      : cn
                        ? "上一个项目 · "
                        : "Previous project · ") + previous.title[language]
                  }
                >
                  <Arrow angle={180} size={17} />
                  <span className={s.peek} aria-hidden>
                    <img alt="" loading="lazy" src={previous.image} />
                    {previous.title[language]}
                  </span>
                </Link>}
                <WorkFinder
                  scope={series ? "studio" : event ? "events" : "projects"}
                  current={items[index].href}
                  directory={directory}
                >
                  <span>
                    {number(index + 1)} / {number(items.length)}
                  </span>
                </WorkFinder>
                <Link
                  href={sibling(next.href)}
                  data-turn="next"
                  prefetch={false}
                  aria-label={
                    (event
                      ? cn
                        ? "下一个活动 · "
                        : "Next event · "
                      : cn
                        ? "下一个项目 · "
                        : "Next project · ") + next.title[language]
                  }
                >
                  <Arrow size={17} />
                  <span className={s.peek} aria-hidden>
                    <img alt="" loading="lazy" src={next.image} />
                    {next.title[language]}
                  </span>
                </Link>
              </nav>
            )}
          </div>
          {!wuwangCase && id !== "articles" && (
            <div className={s.mast}>
              <div>
                <p className={b.eyebrow}>{eyebrow ?? section ?? disciplines[project.type][language]}</p>
                <h1>{title ?? project.title[language]}</h1>
              </div>
              <p>{intro ?? project.text[language]}</p>
            </div>
          )}
          {!wuwangCase && (!section || event === "annual-dinner") && <CaseBrief project={caseKey} />}
        </header>
        {children}
        {!nested && <CaseBrief project={caseKey} review />}
        {related.length > 0 && (
          <nav className={s.related} id="related" aria-label={cn ? "延伸阅读" : "Related work"}>
            <h2 className={b.eyebrow}>{cn ? "延伸阅读" : "Related work"}</h2>
            <div>
              {related.map(item => (
                <Link key={item.href} prefetch={false}
                  href={item.href === source?.href ? backHref : relatedHref(item.href, item.source, suffix)}>
                  <div data-art={item.image}><img alt="" loading="lazy" src={item.image} /></div>
                  <div>
                    <h3>{item.title[language]}</h3>
                    <p>{item.reason[language]}</p>
                  </div>
                  <Arrow size={21} angle={-45} />
                </Link>
              ))}
            </div>
          </nav>
        )}
        {(origin || id !== "articles") && (
          <nav className={s.after} aria-label={cn ? "继续浏览" : "More work"}>
            {following && home ? (
              <Link href={featuredHref(following.href, following.slug)} prefetch={false}
                className={s.nextFeature} data-turn="next">
                <img src={following.image} alt="" loading="lazy" data-art={following.image} />
                <div>
                  <span>{cn ? "下一件精选" : "Next selection"}　{number(position + 2)} / {number(selection.length)}</span>
                  <h2>{following.title[language]}</h2>
                </div>
                <Arrow angle={-45} size={28} />
              </Link>
            ) : !origin && !wuwangCase && (
              <Link href={sibling(next.href)} className={s.next} data-turn="next" prefetch={false}>
                <span>{event ? (cn ? "下一个活动" : "Next event")
                  : series ? (cn ? "同组下一件" : "Next in series")
                  : (cn ? "下一项" : "Next")}　{number((index + 1) % items.length + 1)} / {number(items.length)}</span>
                <div>{next.title[language]}</div>
                <Arrow size={22} />
              </Link>
            )}
            <Link data-turn="back" data-return-art={items[index].image} className={b.textLink} href={backHref}>
              <Arrow angle={180} size={17} />
              {back}
            </Link>
          </nav>
        )}
      </main>
      <BrandFooter />
    </div>
  );
}

export function Section({ id, label, title, children }: { id?: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div id={id} className={s.section + " " + s.rise}>
      <div>
        <p className={b.eyebrow}>{label}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function useFilmAudio() {
  useLayoutEffect(() => {
    const audio = document.querySelector<HTMLAudioElement>("audio[data-global-sound]");
    if (!audio) return;
    const muted = audio.muted;
    audio.muted = true;
    return () => {
      audio.muted = muted;
    };
  }, []);
}

export function Screening({
  restorePosition = false,
  label,
  onClose,
  onKeyDown,
  children,
}: {
  restorePosition?: boolean;
  label: string;
  onClose: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const at = window.scrollY;
    const path = location.pathname;
    dialog.showModal();
    return () => {
      dialog.close();
      // The immersive index and film library restore their own route or playlist.
      if (restorePosition && location.pathname === path && window.scrollY !== at) {
        window.scrollTo({ top: at, behavior: "instant" });
      }
    };
  }, [restorePosition]);
  return (
    <dialog ref={ref} className={s.viewer} aria-label={label} onKeyDown={onKeyDown} onCancel={onClose}>
      {children}
    </dialog>
  );
}

export type Slide = {
  src: string;
  preview?: string;
  title: string;
  meta?: string;
  body?: string;
  tall?: boolean;
  board?: boolean;
  photo?: boolean;
};
export function useGallery(items: Slide[], onSelect?: (index: number) => void) {
  const [active, select] = useState<number | null>(null);
  return {
    open: select,
    viewer:
      active === null ? null : (
        <Lightbox
          items={items}
          index={active}
          select={(index) => {
            select(index);
            onSelect?.(index);
          }}
          close={() => select(null)}
        />
      ),
  };
}
export function Artwork({
  item,
  open,
  priority = false,
  className = "",
}: {
  item: Slide;
  open: () => void;
  priority?: boolean;
  className?: string;
}) {
  const cn = useLanguage().language === "cn";
  return (
    <button
      className={s.art + " " + className}
      data-art={item.preview}
      aria-label={(cn ? "放大查看 · " : "Enlarge · ") + item.title}
      onClick={open}
    >
      <img alt={item.title} src={item.preview ?? item.src} loading={priority ? "eager" : "lazy"} />
      <span aria-hidden>＋</span>
    </button>
  );
}

function Lightbox({
  items,
  index,
  select,
  close,
}: {
  items: Slide[];
  index: number;
  select: (i: number) => void;
  close: () => void;
}) {
  const cn = useLanguage().language === "cn";
  const current = items[index];
  const [zoom, setZoom] = useState(!!current.tall);
  const [failed, setFailed] = useState("");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const focusPoint = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  // Preserve the tapped point inside the fitted image, excluding letterboxing.
  useLayoutEffect(() => {
    const canvas = view.current,
      point = focusPoint.current;
    if (!canvas || !point || !zoom) return;
    focusPoint.current = null;
    canvas.scrollTo({
      left: point.x * canvas.scrollWidth - canvas.clientWidth / 2,
      top: point.y * canvas.scrollHeight - canvas.clientHeight / 2,
      behavior: "instant",
    });
  }, [zoom]);
  function zoomImage(e: MouseEvent<HTMLButtonElement>) {
    if (drag.current?.moved && e.detail > 0) {
      drag.current = null;
      return;
    }
    const img = Array.from(e.currentTarget.querySelectorAll("img"))
      .reverse()
      .find((el) => el.naturalWidth > 0);
    if (!zoom && !current.tall && e.detail > 0 && (img || current.board)) {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = current.board ? 1055 / 1491 : img!.naturalWidth / img!.naturalHeight;
      const width = Math.min(rect.width, rect.height * ratio);
      const height = width / ratio;
      focusPoint.current = {
        x: Math.min(1, Math.max(0, (e.clientX - rect.left - (rect.width - width) / 2) / width)),
        y: Math.min(1, Math.max(0, (e.clientY - rect.top - (rect.height - height) / 2) / height)),
      };
    }
    toggleZoom();
  }
  const strip = useRef<HTMLDivElement>(null);
  // The cover precedes (and isn't numbered with) the original presentation.
  const hasBoards = items[1]?.board;
  const position = (i: number) =>
    hasBoards
      ? i === 0
        ? cn
          ? "空间效果图"
          : "Cover"
        : number(i) + "　/　" + number(items.length - 1)
      : number(i + 1) + "　/　" + number(items.length);
  const showStrip = items.length > 3 && items.every((item) => item.preview);
  useLayoutEffect(() => {
    const rail = strip.current;
    const frame = rail?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (!rail || !frame) return;
    rail.scrollTo({
      left: frame.offsetLeft - (rail.clientWidth - frame.offsetWidth) / 2,
      behavior: "instant",
    });
  }, [index]);
  function change(d: number) {
    if (items.length < 2) return;
    drag.current = null;
    const next = (index + items.length + d) % items.length;
    select(next);
    setZoom(!!items[next].tall);
    view.current?.scrollTo(0, 0);
  }
  function toggleZoom() {
    drag.current = null;
    if (!zoom && !current.tall) focusPoint.current ??= { x: 0.5, y: 0.5 };
    setZoom(!zoom);
    view.current?.scrollTo(0, 0);
  }
  const zoomLabel = zoom ? (cn ? "适应屏幕" : "Fit screen") : cn ? "放大阅读" : "Zoom in";
  return (
    <Screening
      restorePosition
      label={cn ? "图片浏览" : "Image viewer"}
      onClose={close}
      onKeyDown={(e) => {
        if (items.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          change(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className={s.viewerGrid} data-strip={showStrip} data-photo={current.photo}>
        {current.photo && <img key={current.src} className={s.ambient} alt="" src={current.preview} />}
        <div className={s.tools}>
          <span>
            {position(index)}
            {current.photo && <small>{current.meta}</small>}
          </span>
          <button onClick={toggleZoom} aria-pressed={zoom}>
            {zoomLabel}
          </button>
          <button aria-label={cn ? "关闭照片" : "Close photo"} onClick={close}>
            ×
          </button>
        </div>
        <div
          ref={view}
          className={s.canvas}
          data-zoom={zoom}
          data-tall={current.tall}
          data-board={current.board}
          onTouchStart={(e) => {
            touch.current =
              e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current || zoom) return;
            const dx = e.changedTouches[0].clientX - touch.current.x,
              dy = e.changedTouches[0].clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1);
          }}
        >
          <button
            key={current.src}
            aria-label={zoomLabel + " · " + current.title}
            onClick={zoomImage}
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              drag.current = null;
              if (!zoom || e.pointerType !== "mouse" || e.button !== 0) return;
              const canvas = view.current!;
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                left: canvas.scrollLeft,
                top: canvas.scrollTop,
                moved: false,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const p = drag.current;
              if (!p || e.buttons !== 1 || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const dx = e.clientX - p.x,
                dy = e.clientY - p.y;
              if (!p.moved && Math.hypot(dx, dy) < 4) return;
              p.moved = true;
              view.current!.scrollTo({ left: p.left - dx, top: p.top - dy, behavior: "instant" });
            }}
          >
            {current.preview && current.preview !== current.src && <img src={current.preview} alt="" />}
            {failed !== current.src ? (
              <img
                src={current.src}
                alt={current.title}
                onLoad={(e) => {
                  e.currentTarget.dataset.loaded = "true";
                }}
                onError={() => setFailed(current.src)}
              />
            ) : (
              !current.preview && <span>{cn ? "图片暂时无法加载" : "Image unavailable"}</span>
            )}
          </button>
        </div>
        <div className={s.controls}>
          {items.length > 1 && (
            <button aria-label={cn ? "上一张" : "Previous photo"} onClick={() => change(-1)}>
              <Arrow angle={180} />
            </button>
          )}
          <div aria-live="polite" aria-atomic="true">
            <p>
              {current.meta && !current.photo && <span>{current.meta}　</span>}
              {current.title}
            </p>
            {current.body && <p>{current.body}</p>}
          </div>
          {items.length > 1 && (
            <button aria-label={cn ? "下一张" : "Next photo"} onClick={() => change(1)}>
              <Arrow />
            </button>
          )}
        </div>
        {showStrip && (
          <div className={s.strip} ref={strip} role="group" aria-label={cn ? "缩略图" : "Thumbnails"}>
            {items.map((item, i) => (
              <button
                key={item.src}
                aria-current={i === index}
                aria-label={
                  (hasBoards ? position(i) : cn ? "查看第 " + (i + 1) + " 张" : "Show image " + (i + 1)) +
                  " · " +
                  item.title
                }
                onClick={() => change(i - index)}
              >
                <img loading="lazy" alt="" src={item.preview} />
              </button>
            ))}
          </div>
        )}
      </div>
    </Screening>
  );
}
