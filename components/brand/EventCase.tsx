"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { eventTypes, type EventEntry } from "@/data/eventIndex";
import type { Study } from "@/data/eventCases";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import { Related } from "@/components/studio/Studio";
import { Artwork, useGallery, WorkPage, number, type Slide } from "./Work";
import { VisitorPlan } from "./VisitorPlan";
import b from "./Brand.module.css";
import a from "./Work.module.css";
import s from "./EventCase.module.css";

const chapters = [
  ["活动概览", "Overview"],
  ["背景与策略", "Strategy"],
  ["概念与主视觉", "Visual identity"],
  ["空间与动线", "Visitor journey"],
  ["线下物料", "Event materials"],
  ["传播与总结", "Communications"],
];

function Proposal({
  brand,
  pdf,
  images,
  preview,
  highlight,
  open,
}: {
  brand: string;
  pdf?: string;
  images: Slide[];
  preview: number;
  highlight: (n: number) => void;
  open: (n: number) => void;
}) {
  const cn = useLanguage().language === "cn";
  return (
    <div className={s.reader} data-brand={brand}>
      <div>
        <p className={b.eyebrow}>03　/　{pdf ? "Proposal" : "Original boards"}</p>
        <h2>{cn ? "完整提案" : "The proposal"}</h2>
        <p className={a.body}>
          {cn ? "选择章节，放大查看每一页的细节。" : "Choose a chapter to read the boards in Chinese."}
        </p>
        {pdf && (
          <a className={s.download} href={pdf} download>
            {cn ? "下载完整提案" : "Download proposal"}
            <small>PDF　/　{cn ? "6 页" : "6 pages · CN"}</small>
            <Arrow angle={90} size={18} />
          </a>
        )}
        <ol className={s.contents}>
          {images.map((item, i) => (
            <li key={item.src}>
              <button
                type="button"
                data-current={i === preview}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") highlight(i);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) highlight(i);
                }}
                onClick={() => {
                  highlight(i);
                  open(i);
                }}
                aria-label={(cn ? "放大查看 · " : "Enlarge · ") + brand + " " + number(i + 1) + " " + item.title}
              >
                <img src={item.preview} alt="" loading="lazy" />
                <small>{number(i + 1)}</small>
                {item.title}
                <Arrow angle={-45} size={17} />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        className={s.board}
        onClick={() => open(preview)}
        aria-label={(cn ? "阅读当前展板 · " : "Read board · ") + images[preview].title}
      >
        <img key={images[preview].src} alt="" src={images[preview].preview} />
        <span aria-hidden>＋</span>
      </button>
    </div>
  );
}

function Chapters({ hasKit }: { hasKit: boolean }) {
  const cn = useLanguage().language === "cn";
  const [active, select] = useState(0);
  useEffect(() => {
    const sections = ["space", "journey", "proposal", "materials"].flatMap((id) => {
      const el = document.getElementById(id);
      return el ? [el] : [];
    });
    const update = () => {
      const edge = Math.max(180, innerHeight * 0.32);
      select(
        sections.reduce((current, section, i) => (section.getBoundingClientRect().top <= edge ? i : current), 0),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [hasKit]);
  return (
    <nav aria-label={cn ? "案例章节" : "Case chapters"} className={s.chapters} data-kit={hasKit}>
      {[
        ["space", cn ? "空间构想" : "Space"],
        ["journey", cn ? "参观动线" : "Journey"],
        [hasKit ? "proposal" : "materials", cn ? "完整提案" : "Boards"],
        ...(hasKit ? [["materials", cn ? "品牌物料" : "Objects"]] : []),
      ].map(([id, label], i) => (
        <a key={id} href={"#" + id} aria-current={active === i ? "location" : undefined}>
          <small>{number(i + 1)}</small>
          {label}
        </a>
      ))}
    </nav>
  );
}

type CaseProps = { entry: Exclude<EventEntry, { type: "live" }>; study: Study };
export function EventCase({ entry, study }: CaseProps) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const [preview, highlight] = useState(0);
  const { archive } = study;
  const brand = entry.slug.toUpperCase();
  const meta = cn ? "AI 辅助效果图" : "AI-assisted visualisation";
  const [sample, choose] = useState(0);
  const print = "/portfolio/events/" + entry.slug + "-print.svg";
  const kit = "/portfolio/events/" + entry.slug + "-kit.jpg";
  const dir = "/portfolio/events/proposals/" + entry.slug + "/";
  const hasKit = archive.kind === "kit";
  const pages = hasKit ? [1, 2, 3, 4, 5, 6] : archive.pages;
  const images: Slide[] = pages.map((file, i) => ({
    board: true,
    src: hasKit
      ? dir + number(file) + ".jpg"
      : "/projects/visual-materials/" + brand + "/" + number(file) + "_visual.png",
    preview: hasKit ? dir + number(file) + "-sm.jpg" : "/portfolio/work/" + entry.slug + "-" + file + ".webp",
    title: hasKit && i === 5 ? (cn ? "传播与评估" : "Launch & evaluation") : chapters[i][cn ? 0 : 1],
    meta:
      entry.name[language] +
      "　/　" +
      (hasKit ? (cn ? "概念展板" : "Concept board") : cn ? "原始展板" : "Original board"),
  }));
  const objects: Slide[] = hasKit
    ? [
        { src: kit, title: archive.name[language], meta },
        { src: print, title: cn ? "物料展开稿" : "Print layout", meta: entry.name[language] },
        {
          src: "/portfolio/events/" + entry.slug + "-visit.jpg",
          title: cn ? "现场体验" : "Visitor experience",
          meta,
        },
        {
          src: "/portfolio/events/" + entry.slug + "-pack.jpg",
          title: cn ? "延伸应用" : "Campaign materials",
          meta,
        },
      ]
    : [];
  const samples = useGallery(objects, choose);
  const cover = { src: entry.image, preview: entry.image, title: entry.title[language], meta };
  const gallery = useGallery([cover, ...images], (index) => {
    if (index > 0) highlight(index - 1);
  });
  return (
    <WorkPage
      id="brand-events"
      event={entry.slug}
      title={entry.name[language]}
      section={eventTypes[entry.type][language] + "　/　" + entry.title[language]}
      intro={study.intro[language]}
    >
      <article className={s.case} style={{ "--hue": study.accent } as CSSProperties}>
        <figure id="space" className={s.hero}>
          <Artwork priority item={cover} open={() => gallery.open(0)} />
          <figcaption>
            {entry.type === "study"
              ? cn
                ? "非委托概念研究 · 空间效果图由 AI 辅助制作"
                : "Independent study · AI-assisted spatial visualisation"
              : cn
                ? "虚构品牌 · 空间及物料效果图由 AI 辅助制作"
                : "Fictional brand · AI-assisted space and object studies"}
          </figcaption>
        </figure>
        <Chapters hasKit={hasKit} />
        <section className={s.idea + " " + a.rise}>
          <div>
            <p className={b.eyebrow}>01　/　Spatial concept</p>
            <h2>{study.idea[language]}</h2>
          </div>
          <p className={a.body}>{study.strategy[language]}</p>
        </section>
        <section id="journey" className={s.journey}>
          <VisitorPlan
            slug={entry.slug}
            stops={study.stops}
            showPlan={() => {
              highlight(3);
              gallery.open(4);
            }}
          />
        </section>
        <section id={hasKit ? "proposal" : "materials"} className={s.materials + " " + a.rise}>
          <Proposal
            brand={brand}
            pdf={hasKit ? dir + entry.slug + ".pdf" : undefined}
            images={images}
            preview={preview}
            highlight={highlight}
            open={(i) => gallery.open(i + 1)}
          />
        </section>
        {hasKit && (
          <section id="materials" className={s.objects + " " + a.rise}>
            <div className={s.kit}>
              <div>
                <p className={b.eyebrow}>04　/　Brand objects</p>
                <h2>{archive.name[language]}</h2>
                <p className={a.body + " " + s.caption} aria-live="polite">
                  {sample === 0 ? archive.description[language] : archive.captions[sample - 1][language]}
                </p>
                <div className={s.inks} aria-label={cn ? "品牌配色" : "Palette"}>
                  {archive.palette.map((color) => (
                    <span key={color}>
                      <i style={{ backgroundColor: color }} />
                      {color}
                    </span>
                  ))}
                </div>
                <div className={s.samples} role="group" aria-label={cn ? "查看物料" : "Object views"}>
                  {(cn
                    ? ["物料效果", "展开稿", "体验现场", "延伸应用"]
                    : ["In use", "Print layout", "Visitors", "Campaign"]
                  ).map((name, i) => (
                    <button key={i} aria-pressed={i === sample} onClick={() => choose(i)}>
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <Artwork key={sample} item={objects[sample]} open={() => samples.open(sample)} />
            </div>
            {samples.viewer}
          </section>
        )}
        {gallery.viewer}
      </article>
      {(entry.slug === "slope" || entry.slug === "moss") && <Related from="events" brand={entry.slug} />}
    </WorkPage>
  );
}
