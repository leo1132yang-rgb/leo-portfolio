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
import { useWorkEntry } from "@/hooks/useFeatured";
import { disciplines, portfolio as projects } from "@/data/portfolioProjects";
import { useLanguage } from "../LanguageProvider";
import { Arrow, BrandFooter, BrandHeader } from "./Brand";
import b from "./Brand.module.css";
import s from "./Work.module.css";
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
  const project = projects.find((p) => p.id === id)!;
  const { home, profile, suffix } = useWorkEntry();
  const nested = section && !series && !event;
  const origin = nested ? "" : home || profile;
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
            title: item.title,
            image:
              "image" in item
                ? item.image
                : "/projects/poster-design/thumbnails/event-ad-posters/19_event_ad_poster.jpg",
          })));
  const target = series?.current ?? (event ? "/cases/" + event : "/projects/" + id);
  const index = items.findIndex((item) => item.href === target);
  const next = items[(index + 1) % items.length],
    previous = items[(index + items.length - 1) % items.length];
  const eventList = "/projects/brand-events#case-" + event;
  const backHref =
    origin ||
    (series
      ? "/projects/" + id + "#" + target.split("/").pop()
      : event
        ? eventList
        : section
          ? "/projects/" + id + suffix
          : "/projects");
  const back =
    origin && profile
      ? cn
        ? "返回个人履历"
        : "Back to profile"
      : origin && home
        ? cn
          ? "返回首页精选"
          : "Back to selected work"
        : event
          ? cn
            ? "全部活动"
            : "All events"
          : section
            ? (cn ? "返回" : "Back to ") + project.title[language]
            : cn
              ? "返回项目作品"
              : "Back to Work";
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
      />
      <main className={b.wrap + " " + s.work}>
        <header className={s.heading}>
          <div className={s.light} aria-hidden>
            <img alt="" fetchPriority="low" src={items[index].image} />
          </div>
          <div className={s.bar}>
            <Link href={backHref} data-return-art={items[index].image} data-turn="back">
              <Arrow angle={180} size={17} />
              {back}
            </Link>
            {origin ? (
              <Link href={event ? eventList : series ? "/projects/" + id : "/projects"}>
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
                <Link
                  href={previous.href}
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
                </Link>
                <WorkFinder
                  scope={series ? "studio" : event ? "events" : "projects"}
                  current={items[index].href}
                >
                  <span>
                    {number(index + 1)} / {number(items.length)}
                  </span>
                </WorkFinder>
                <Link
                  href={next.href}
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
          {id !== "articles" && (
            <div className={s.mast}>
              <div>
                <p className={b.eyebrow}>{eyebrow ?? section ?? disciplines[project.type][language]}</p>
                <h1>{title ?? project.title[language]}</h1>
              </div>
              <p>{intro ?? project.text[language]}</p>
            </div>
          )}
        </header>
        {children}
        {origin ? (
          <nav className={s.after}>
            <Link href={origin} className={b.textLink}>
              <Arrow angle={180} />
              {back}
            </Link>
          </nav>
        ) : (
          id !== "articles" && (
            <nav className={s.after + " " + b.approach} aria-label={cn ? "继续浏览" : "More work"}>
              <Link href={next.href} className={s.next} data-turn="next">
                <div>
                  <span className={b.eyebrow}>
                    {event ? (cn ? "下一个活动" : "Next event") : cn ? "下一个项目" : "Next project"}
                  </span>
                  {next.title[language]}
                </div>
                <img loading="lazy" alt="" data-art={next.image} src={next.image} />
                <Arrow size={48} />
              </Link>
              <Link data-turn="back" className={b.textLink} href={backHref}>
                <Arrow angle={180} size={17} />
                {section || event ? back : cn ? "全部项目" : "All projects"}
              </Link>
            </nav>
          )
        )}
      </main>
      <BrandFooter />
    </div>
  );
}

export function Section({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className={s.section + " " + s.rise}>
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
  label,
  onClose,
  onKeyDown,
  children,
}: {
  label: string;
  onClose: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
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
