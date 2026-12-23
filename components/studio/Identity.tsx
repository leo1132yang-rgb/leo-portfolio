"use client";

import { useRef, useState, useEffect } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/brand/BrandLink";
import { Artwork, useGallery } from "@/components/brand/Work";
import { type Brand, studyList } from "@/data/studio";
import { applications, chapters } from "@/data/vi";
import { Arrow } from "@/components/brand/Brand";
import { identities } from "@/data/identity";
import { Swatches } from "./Swatches";
import s from "./Studio.module.css";
import v from "./Identity.module.css";

function Lockup({ brand }: { brand: Brand }) {
  if (brand === "wujian")
    return (
      <g fontFamily="'Songti SC', SimSun, 'Noto Serif CJK SC', serif">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d="M162 48 C200 55 197 20 236 47"
            stroke="currentColor"
            strokeWidth="2.6"
            fill="none"
            transform={"translate(" + (i - 1) * 5 + " " + i * 9 + ")"}
          />
        ))}
        <text x="200" y="146" fontSize="76">
          雾
        </text>
        <text x="200" y="236" fontSize="76">
          间
        </text>
        <text x="205" y="281" fontSize="19" letterSpacing="10">
          WUJIAN
        </text>
      </g>
    );
  if (brand === "slope")
    return (
      <g>
        <circle cx="65" cy="62" r="9" />
        <circle cx="65" cy="86" r="9" />
        <path d="M180 95 L344 41 V95 Z" />
        <text
          x="200"
          y="256"
          fontSize="187"
          fontFamily="Impact,'Arial Black',sans-serif"
          fontWeight="900"
          textLength="298"
          lengthAdjust="spacingAndGlyphs"
        >
          SLOPE 07
        </text>
      </g>
    );
  return (
    <g>
      <g transform="translate(173 182) rotate(23)">
        <path d="M0 12 Q-8 -58 0 -140" fill="none" stroke="currentColor" strokeWidth="2" />
        {Array.from({ length: 10 }, (_, i) => {
          const scale = 1.05 - Math.pow(i / 10, 1.55);
          return [1, -1].map((k) => (
            <path
              key={i + "-" + k}
              transform={"translate(-3 " + (-12 * i + k * 2) + ") scale(" + scale * k + " " + scale + ")"}
              d="M0 0 Q8 -15 23 -19 L20 -16 Q30 -21 47 -32 Q37 -10 26 -9 L29 -12 Q20 -5 0 0"
            />
          ));
        })}
        <path d="M-2 -107 Q-12 -132 3 -155 Q9 -135 -2 -107" />
      </g>
      <text x="204" y="253" fontFamily="Baskerville,Georgia,serif" fontSize="34" letterSpacing="8.5">
        MOSS HOUR
      </text>
    </g>
  );
}

function Contents() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const [current, setCurrent] = useState(0);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const elements = chapters.map(([id]) => document.getElementById(id)!);
    let frame = 0;
    function update() {
      frame = 0;
      const bounds = nav.current!.getBoundingClientRect();
      const edge = bounds.bottom + Math.min(innerHeight * 0.22, 150);
      setCurrent(Math.max(0, elements.filter((el) => el.getBoundingClientRect().top <= edge).length - 1));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <nav className={v.contents} ref={nav} aria-label={cn ? "视觉手册章节" : "Manual chapters"}>
      {chapters.map(([id, label], i) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={current === i ? "location" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
            e.preventDefault();
            history.replaceState(history.state, "", "#" + id);
            const target = document.getElementById(id)!;
            target.focus({ preventScroll: true });
            target.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
            });
          }}
        >
          <small>0{i + 1}</small>
          {label[l]}
        </a>
      ))}
    </nav>
  );
}

export function Identity({ brand }: { brand: Brand }) {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const spec = identities[brand];
  const study = studyList("identity").find((item) => item.slug === brand)!;
  const [reverse, setReverse] = useState(false),
    [grid, setGrid] = useState(false);
  const mark = useRef<SVGSVGElement>(null);
  const edition = applications[brand];
  const stem = "/portfolio/vi/" + brand;
  const items = [
    { src: study.image, preview: study.image, title: spec.name + (cn ? " · 包装应用" : " · Packaging") },
    { src: stem + "-range.svg", title: edition.range[l] },
    { src: spec.extension, title: spec.application[l] },
    ...edition.titles.map((title, i) => ({ src: stem + "-" + i + ".svg", title: title[l] })),
    { src: stem + "-goods.webp", title: edition.goods[l] },
    { src: edition.placeImage, title: edition.place[l] },
  ];
  const rail = useRef<HTMLDivElement>(null);
  const [poster, setPoster] = useState(0);
  function selectPoster(n: number, animate = true) {
    const el = rail.current;
    if (!el || n < 0 || n > 2) return;
    const gap = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    el.scrollTo({
      left: gap * n,
      behavior: animate && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
    });
  }
  const gallery = useGallery(items, (index) => selectPoster(index - 3, false));
  function plate(i: number, style = v.flatlay) {
    return <Artwork className={style} item={items[i]} open={() => gallery.open(i)} />;
  }
  function heading(i: number, title: string, body: string) {
    return (
      <div className={v.chapterHead}>
        <div>
          <span className={s.tag}>
            0{i + 1}　/　{chapters[i][1][l]}
          </span>
          <h2>{title}</h2>
        </div>
        <p>{body}</p>
      </div>
    );
  }
  const [dark, light] = spec.palette;
  function download() {
    const link = document.createElement("a");
    link.download = brand + "-lockup.svg";
    link.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(mark.current!.outerHTML);
    link.click();
  }
  return (
    <>
      <Contents />
      <section id="marks" tabIndex={-1} className={v.chapter}>
        <div className={v.diptych}>
          <Artwork className={v.product} item={items[0]} open={() => gallery.open(0)} priority />
          <div
            className={v.proof}
            style={{ backgroundColor: reverse ? dark : light, color: reverse ? light : dark }}
          >
            <span className={s.tag}>{spec.name}　/　VI</span>
            <div className={v.lockup} data-grid={grid}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                ref={mark}
                viewBox="0 0 400 320"
                textAnchor="middle"
                fill="currentColor"
                style={{ color: reverse ? light : dark }}
                role="img"
                aria-label={spec.name}
              >
                <Lockup brand={brand} />
              </svg>
            </div>
            <div className={s.tools}>
              <button aria-pressed={reverse} onClick={() => setReverse(!reverse)}>
                {cn ? "反白" : "Reverse"}
              </button>
              <button aria-pressed={grid} onClick={() => setGrid(!grid)}>
                {cn ? "网格" : "Grid"}
              </button>
              <button onClick={download}>{cn ? "下载" : "Save"} SVG ↓</button>
            </div>
          </div>
        </div>
        <div className={v.notes}>
          <div>
            <span className={s.tag}>A　/　{cn ? "字标与图形" : "Lockup"}</span>
            <h2>{spec.mark[l]}</h2>
          </div>
          <div>
            <p>{spec.rules[l]}</p>
            <p>{spec.type[l]}</p>
          </div>
        </div>
        <div className={v.notes}>
          <div>
            <span className={s.tag}>B　/　{cn ? "色彩系统" : "Palette"}</span>
            <p>{spec.colours[l]}</p>
            <Link className={v.extract} href={"/projects/ai-lab/palette?brand=" + brand}>
              {cn ? "从包装图中取色" : "Sample the packaging image"} ↗
            </Link>
          </div>
          <Swatches key={l} colours={spec.palette} />
        </div>
      </section>
      <section id="range" tabIndex={-1} className={v.chapter}>
        {heading(1, edition.range[l], edition.rangeNote[l])}
        <div className={v.pair}>
          {plate(1)}
          <div>
            <span className={s.tag}>{cn ? "包装正面稿" : "Front elevations"}</span>
            <p>{edition.material[l]}</p>
            <a className={v.extract} href={items[1].src} download>
              {cn ? "下载包装图" : "Save range"} SVG ↓
            </a>
          </div>
        </div>
        <div className={v.notes}>
          <div>
            <span className={s.tag}>{cn ? "纸品应用" : "Stationery"}</span>
            <h2>{spec.application[l]}</h2>
            <p>{spec.notes[l]}</p>
          </div>
          {plate(2)}
        </div>
      </section>
      <section id="campaign" tabIndex={-1} className={v.chapter}>
        {heading(2, edition.campaign[l], edition.campaignNote[l])}
        <div className={v.steps}>
          <span aria-live="polite">0{poster + 1}　/　03</span>
          <button
            aria-label={cn ? "上一张海报" : "Previous poster"}
            disabled={!poster}
            onClick={() => selectPoster(poster - 1)}
          >
            <Arrow angle={180} />
          </button>
          <button
            aria-label={cn ? "下一张海报" : "Next poster"}
            disabled={poster === 2}
            onClick={() => selectPoster(poster + 1)}
          >
            <Arrow />
          </button>
        </div>
        <div
          className={v.posters}
          ref={rail}
          data-poster-rail=""
          onScroll={(e) => {
            const el = e.currentTarget;
            const gap =
              el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
            if (gap > 0) setPoster(Math.min(2, Math.max(0, Math.round(el.scrollLeft / gap))));
          }}
        >
          {[3, 4, 5].map((i) => (
            <figure key={i}>
              {plate(i, v.print)}
              <figcaption>
                <span>
                  0{i - 2}　{items[i].title}
                </span>
                <a
                  href={items[i].src}
                  download
                  aria-label={(cn ? "下载海报" : "Download poster ") + items[i].title}
                >
                  SVG ↓
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section id="goods" tabIndex={-1} className={v.chapter}>
        {heading(3, edition.goods[l], edition.goodsNote[l])}
        {plate(6, v.scene)}
      </section>
      <section id="place" tabIndex={-1} className={v.chapter}>
        {heading(4, edition.place[l], edition.placeNote[l])}
        {plate(7, brand === "wujian" ? v.scene : v.wide)}
        <div className={v.finish}>
          <span>{edition.brand}</span>
          <a className={s.action} href={stem + ".pdf"} download>
            {cn ? "下载品牌手册" : "Identity manual"} PDF ↓
          </a>
        </div>
      </section>
      {gallery.viewer}
    </>
  );
}
