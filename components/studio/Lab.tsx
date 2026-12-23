"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/brand/BrandLink";
import { useLanguage } from "@/components/LanguageProvider";
import { number } from "@/components/brand/Work";
import { conceptFilms } from "@/data/films";
import { copy, studyList, type Experiment } from "@/data/studio";
import { paletteFromPixels, retrieve } from "@/lib/studioTools";
import { Swatches } from "./Swatches";
import s from "./Studio.module.css";
import a from "./Lab.module.css";

const samples = studyList("identity");
function Palette() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const input = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState(samples[0].image),
    [size, setSize] = useState(5);
  const [colours, setColours] = useState<string[]>([]),
    [error, setError] = useState(false);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("brand");
    const sample = samples.find((item) => item.slug === slug);
    if (sample) setImage(sample.image);
  }, []);
  useEffect(
    () => () => {
      if (image.startsWith("blob:")) URL.revokeObjectURL(image);
    },
    [image],
  );
  useEffect(() => {
    let active = true;
    setColours([]);
    const img = new Image();
    img.src = image;
    img
      .decode()
      .then(() => {
        if (!active) return;
        const canvas = document.createElement("canvas");
        const scale = 96 / Math.max(img.naturalWidth, img.naturalHeight);
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const result = paletteFromPixels(ctx.getImageData(0, 0, canvas.width, canvas.height).data, size);
        if (!result.length) throw Error();
        setColours(result);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [image, size]);

  function choose(src: string) {
    setError(false);
    setImage(src);
  }
  const sheet =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    colours.length * 190 +
    '" height="260"><rect width="100%" height="100%" fill="white"/>' +
    colours
      .map(
        (hex, i) =>
          '<rect x="' +
          190 * i +
          '" width="190" height="200" fill="' +
          hex +
          '"/><text x="' +
          (190 * i + 16) +
          '" y="237" font-family="monospace" font-size="21">' +
          hex +
          "</text>",
      )
      .join("") +
    "</svg>";
  return (
    <>
      <div className={a.sampler}>
        <div className={a.sample}>
          {!error && (
            <img
              style={image.startsWith("blob:") ? { objectFit: "contain" } : undefined}
              data-art={image}
              src={image}
              alt={cn ? "取色原图" : "Colour reference"}
            />
          )}
          <div className={a.dots} aria-hidden>
            {colours.map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className={a.panel}>
          <span className={s.tag}>K-MEANS　/　RGB</span>
          <h2>{cn ? "选择一张照片" : "Choose an image"}</h2>
          <div className={s.chips}>
            {samples.map((item) => (
              <button
                key={item.slug}
                aria-pressed={image === item.image && !error}
                onClick={() => choose(item.image)}
              >
                {item.title[l]}
              </button>
            ))}
          </div>
          <input
            hidden
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              if (
                file.size > 12 * 1024 * 1024 ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
              ) {
                setError(true);
                return;
              }
              choose(URL.createObjectURL(file));
            }}
          />
          <button className={s.action} onClick={() => input.current?.click()}>
            {cn ? "选择本地照片" : "Open local image"} ＋
          </button>
          <p className={s.note}>
            {cn ? "仅在本机取色，照片不会上传。" : "Processed on this device. Photos stay here."} JPG / PNG /
            WebP · ≤ 12 MB
          </p>
          {error && (
            <p role="alert">
              {cn ? "无法读取，请换一张可见的照片。" : "Unable to read this image. Try another photo."}
            </p>
          )}
        </div>
      </div>
      {!error && (
        <div className={a.result}>
          <div className={s.toolbar}>
            <div className={s.chips}>
              {cn ? "最多提取" : "Up to"}
              {[3, 5, 7].map((n) => (
                <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>
                  {n}
                </button>
              ))}
            </div>
            {colours.length > 0 && (
              <a
                download="leo-palette.svg"
                className={s.action}
                href={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(sheet)}
              >
                {cn ? "下载色卡" : "Save palette"} SVG ↓
              </a>
            )}
          </div>
          <Swatches key={colours.join("") + l} colours={colours} />
          <p className={s.note}>
            {cn
              ? "K-means 将相似像素分组，按面积排列各组平均色。纯色图片只会出现一种色值。"
              : "K-means groups similar pixels. Averages appear in order of coverage. A solid image yields one swatch."}
          </p>
        </div>
      )}
    </>
  );
}

const moods = [
  [
    copy("暖调逆光", "Warm"),
    copy(
      "日落逆光，右侧暖色轮廓，黑旗压暗左侧，保留高光层次",
      "Sunset backlight, warm rim on the right, negative fill on the left, retain highlight detail",
    ),
  ],
  [
    copy("冷调柔光", "Cool"),
    copy(
      "阴天漫射光，冷灰背景，柔和顶光与低反差阴影",
      "Overcast daylight, cool grey background, diffused top light and soft shadows",
    ),
  ],
  [
    copy("硬光高反差", "Hard"),
    copy(
      "窄束侧光从左上方切入，深黑背景，反光边缘锐利",
      "Narrow beam from upper left, deep black background and sharp specular edges",
    ),
  ],
];
const moves = [
  copy(
    "35 mm 建立环境，机位低，稳定前移，沿亮部切入下一镜",
    "35 mm establishing view, track forward at a low angle, match cut on the highlight",
  ),
  copy(
    "100 mm 微距，锁定机位，焦点由前景过渡到细节",
    "100 mm macro, locked camera, pull focus from foreground to detail",
  ),
  copy(
    "85 mm 侧向滑轨，保持主体比例，利用前景遮挡转场",
    "85 mm lateral dolly, maintain scale, cut behind a foreground occlusion",
  ),
  copy(
    "50 mm 缓慢拉远，留白置于右侧，最后半秒静止",
    "50 mm slow pullback, leave space at right and hold the last half-second",
  ),
];
function Shots() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const films = conceptFilms(l);
  const [id, setId] = useState("ambre"),
    [mood, setMood] = useState(0),
    [length, setLength] = useState(16);
  const [direction, setDirection] = useState("");
  const film = films.find((f) => f.slug === id)!;
  const list = film.shots!;
  const shots = (id === "runtian" ? [list[1], list[3], list[6], list[7]] : list).map((shot, i) => {
    const time = number((i * length) / 4) + "–" + number(((i + 1) * length) / 4) + "s";
    const line = [
      film.title + " · " + film.projectName,
      shot.label,
      moves[i][l],
      moods[mood][1][l],
      direction.trim(),
    ]
      .filter(Boolean)
      .join(" / ");
    return { ...shot, line, time };
  });
  const text = shots.map(({ time, line }) => time + "  " + line).join("\n\n");
  return (
    <>
      <div className={a.sampler}>
        <div className={a.sample}>
          <img data-art={film.cover} src={film.cover} alt={film.title} />
        </div>
        <div className={a.panel}>
          <span className={s.tag}>PROMPT BUILDER　/　04 CUTS</span>
          <div className={s.chips}>
            {films.map((f) => (
              <button key={f.slug} aria-pressed={f.slug === id} onClick={() => setId(f.slug)}>
                {f.title}
              </button>
            ))}
          </div>
          <div className={s.chips}>
            {moods.map(([label], i) => (
              <button key={i} aria-pressed={mood === i} onClick={() => setMood(i)}>
                {label[l]}
              </button>
            ))}
          </div>
          <div className={s.chips}>
            {[8, 16, 24].map((n) => (
              <button key={n} aria-pressed={length === n} onClick={() => setLength(n)}>
                {n} s
              </button>
            ))}
          </div>
          <input
            value={direction}
            maxLength={100}
            onChange={(e) => setDirection(e.target.value)}
            aria-label={cn ? "补充导演要求" : "Additional direction"}
            placeholder={
              cn ? "补充要求，如「保留玻璃上的微小划痕」" : "Add direction, e.g. keep fine scratches on glass"
            }
          />
          <p className={s.note}>
            {cn
              ? "用原片静帧作参考。调整选项只改写拍摄提示词，不生成新视频。"
              : "Original stills for reference. Controls update the prompt template only."}
          </p>
        </div>
      </div>
      <div className={a.result}>
        <div className={s.toolbar}>
          <Link href={"/projects/videos#film-" + id}>{cn ? "查看概念原片" : "View original film"} ↗</Link>
          <a
            className={s.action}
            download={id + "-" + length + "s-" + l + ".txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
          >
            {cn ? "导出提示词" : "Save prompts"} TXT ↓
          </a>
        </div>
        <ol className={a.shots}>
          {shots.map((shot) => (
            <li key={shot.still}>
              <img alt={shot.label} src={shot.still} />
              <span className={s.tag}>
                {shot.time}　/　{shot.label}
              </span>
              <p>{shot.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

const starters = [
  copy("雾间的配色", "Wujian palette"),
  copy("咖啡盲品卡", "Tasting card"),
  copy("苔时的受众", "Moss Hour audience"),
];
function Archive() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const [query, setQuery] = useState(starters[0][l]);
  const results = useMemo(() => retrieve(query, l), [query, l]);
  return (
    <div className={a.archive}>
      <div className={a.search}>
        <img src="/portfolio/studio/index.webp" data-art="/portfolio/studio/index.webp" alt="" />
        <div>
          <span className={s.tag}>TF–IDF　/　18 {cn ? "段品牌资料" : "PASSAGES"}</span>
          <input
            type="search"
            maxLength={100}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={cn ? "检索品牌资料" : "Search the collection"}
            placeholder={cn ? "输入品牌、颜色或受众" : "Brand, colour or audience"}
          />
          <div className={s.chips}>
            {starters.map((q) => (
              <button key={q.en} onClick={() => setQuery(q[l])} aria-pressed={q[l] === query}>
                {q[l]}
              </button>
            ))}
          </div>
          <p className={s.note}>
            {cn
              ? "按匹配词数与 TF-IDF 权重排序，只摘录站内公开的概念作品。"
              : "Ranked by term overlap and TF-IDF. Excerpts come from public concept studies."}
          </p>
        </div>
      </div>
      <div aria-live="polite" className={a.matches}>
        {results.map((r, i) => (
          <Link href={r.href} key={r.body}>
            <span className={s.tag}>
              {number(i + 1)}　/　{r.matched.join(" · ")}
            </span>
            <p>{r.body}</p>
            <span>
              {r.name} ·{" "}
              {r.collection === "identity" ? (cn ? "视觉系统" : "Identity") : cn ? "内容运营" : "Editorial"}{" "}
              ↗
            </span>
          </Link>
        ))}
        {!results.length && (
          <p>
            {!query.trim()
              ? cn
                ? "输入一个关键词开始检索。"
                : "Enter a search term."
              : cn
                ? "没有匹配的资料。试试「配色」或「纸品」。"
                : "No sources found. Try “palette” or “paper”."}
          </p>
        )}
      </div>
    </div>
  );
}
export function Lab({ experiment }: { experiment: Experiment }) {
  const { language } = useLanguage();
  return (
    <div className={a.lab}>
      {experiment === "palette" ? (
        <Palette />
      ) : experiment === "shots" ? (
        <Shots />
      ) : (
        <Archive key={language} />
      )}
    </div>
  );
}
