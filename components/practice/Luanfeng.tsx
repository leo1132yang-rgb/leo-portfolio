"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { archiveRoot, materials, pieces, plan, sceneNotes, plates, profiles, sources } from "@/data/luanfeng";
import { useLanguage } from "../LanguageProvider";
import { films } from "@/data/films";
import { WuwangFilm } from "../VideoProjectsPage";
import { Arrow } from "../brand/Brand";
import { number, useGallery } from "../brand/Work";
import { Choices } from "./Practice";
import s from "./Luanfeng.module.css";

// A window into the full, unretouched project sheet. The gallery always opens the whole sheet.
const sheet = (n: number) => archiveRoot + number(n) + ".jpg";
type Window = [number, number, number, number, number];
function Plate({ area, alt = "", eager = false }: { area: Window; alt?: string; eager?: boolean }) {
  const [n, x, y, w, h] = area;
  return (
    <span className={s.plate} style={{ aspectRatio: w + "/" + h }}>
      <img
        alt={alt}
        src={sheet(n)}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        style={{
          width: (plates[n - 1][0] * 100) / w + "%",
          left: (-100 * x) / w + "%",
          top: (-100 * y) / h + "%",
        }}
      />
    </span>
  );
}
const chapters = [
  ["market", "市场分析", "Market"],
  ["people", "用户画像", "Audiences"],
  ["position", "系列定位", "Positioning"],
  ["jewellery", "首饰图鉴", "Jewellery"],
  ["series-film", "系列短片", "Film"],
  ["press", "宣传物料", "Campaign"],
  ["launch", "推广节奏", "Rollout"],
];
function Contents({ cn }: { cn: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [at, set] = useState(0);
  useEffect(() => {
    const targets = chapters.map(([key]) => document.getElementById(key)!);
    function watch() {
      if (!nav.current) return;
      const edge = nav.current.getBoundingClientRect().bottom + 56;
      let next = 0;
      for (let i = 1; i < targets.length; i++) if (targets[i]?.getBoundingClientRect().top <= edge) next = i;
      set(next);
    }
    watch();
    window.addEventListener("scroll", watch, { passive: true });
    window.addEventListener("resize", watch);
    return () => {
      window.removeEventListener("scroll", watch);
      window.removeEventListener("resize", watch);
    };
  }, []);
  const after = chapters[at + 1] ?? ["crown", "国博纪录片", "Crown film"];
  return (
    <nav ref={nav} className={s.toc} aria-label={cn ? "提案目录" : "Proposal contents"}>
      <span>{cn ? "鸾凤和鸣" : "WUWANG"}</span>
      <div>
        {chapters.map(([id, zh, en], i) => (
          <a href={"#" + id} key={id} aria-current={at === i ? "location" : undefined}>
            {cn ? zh : en}
          </a>
        ))}
        <i aria-hidden style={{ transform: "translateX(" + at * 100 + "%)" }} />
      </div>
      <label>
        <span>{number(at + 1)} / 07</span> {chapters[at][cn ? 1 : 2]} <Arrow size={13} angle={90} />
        <select
          value={chapters[at][0]}
          aria-label={cn ? "选择章节" : "Select chapter"}
          onChange={(e) => {
            location.hash = e.currentTarget.value;
          }}
        >
          {chapters.map(([id, zh, en], i) => (
            <option key={id} value={id}>
              {number(i + 1)}　{cn ? zh : en}
            </option>
          ))}
        </select>
      </label>
      <a className={s.advance} href={"#" + after[0]}>
        {after[cn ? 1 : 2]}
        <Arrow size={16} />
      </a>
      <a className={s.up} href="#luanfeng" aria-label={cn ? "回到系列封面" : "Back to collection cover"}>
        <Arrow size={17} angle={-90} />
      </a>
    </nav>
  );
}
function Chapter({ n, title, cn, children }: { n: number; cn: boolean; title: string; children: ReactNode }) {
  const [id, zh, en] = chapters[n - 1];
  return (
    <section className={s.chapter} id={id}>
      <div className={s.heading}>
        <small>
          <span>{number(n)}</span>
          {cn ? zh : en}
        </small>
        <h3>
          {cn
            ? title.split("，").map((part, i, all) => (
                <span key={part}>
                  {part}
                  {i < all.length - 1 ? "，" : ""}
                </span>
              ))
            : title}
        </h3>
      </div>
      {children}
    </section>
  );
}
function Market({ cn }: { cn: boolean }) {
  return (
    <Chapter
      n={1}
      cn={cn}
      title={cn ? "一件婚嫁首饰，婚礼后还能戴多久？" : "What becomes of wedding jewellery after the day?"}
    >
      <div className={s.market}>
        <div className={s.graph}>
          <h4>{cn ? "珠宝门店销售额占比" : "Share of store sales"}</h4>
          <div className={s.legend}>
            <span>{cn ? "2024 上半年" : "H1 2024"}</span>
            <span>{cn ? "2025 上半年" : "H1 2025"}</span>
          </div>
          {[
            [27, 37],
            [24, 19],
          ].map((pair, index) => (
            <div className={s.bars} key={index}>
              <span>{(cn ? ["自戴", "婚庆"] : ["Self", "Bridal"])[index]}</span>
              <div>
                {pair.map((value, i) => (
                  <div key={i}>
                    <i style={{ width: value * 2.2 + "%" }} />
                    <b>{value}%</b>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p>
            {cn
              ? "世界黄金协会与中国黄金报社零售调研，2025 年收集 576 份店长及区域负责人有效反馈。图中仅列两类场景。"
              : "World Gold Council and China Gold News. 576 responses from store and area managers in 2025. Two occasions shown."}
          </p>
        </div>
        <div className={s.reason}>
          <small>{cn ? "行业参照　 /　 项目回看" : "Retail context　 /　 Retrospective"}</small>
          <p>
            {cn
              ? "剧本第二稿把「鸾凤和鸣」放在婚嫁场景里。婚礼给了首饰一个被记住的时刻。到了第二天，她还愿意打开首饰盒吗？"
              : "The second draft places the collection in a wedding context. A ceremony gives the jewellery its first memory. What makes the wearer open the box the next morning?"}
          </p>
          <p>
            {cn
              ? "早在 2022 年，受访珠宝零售商近四成收入已来自自戴。后续调研中，2025 年上半年自戴占比比上年同期高 10 个百分点。因此我建议保留婚嫁的情感主线，用可拆流苏展示日常再戴的理由。"
              : "In 2022, purchases for oneself brought in nearly 40% of surveyed retailers’ revenue. The share in the first half of 2025 was ten percentage points above a year earlier. Keep the wedding story and show how the detachable drops extend its life."}
          </p>
          <div className={s.sources}>
            <a target="_blank" rel="noreferrer" href={sources.retail22}>
              {cn ? "2022 调研 · 图 5" : "2022 · Fig. 5"} <Arrow angle={-45} size={14} />
            </a>
            <a href={sources.retail25} target="_blank" rel="noreferrer">
              {cn ? "2025 调研 · 图 9" : "2025 · Fig. 9"}
              <Arrow angle={-45} size={14} />
            </a>
          </div>
          <p className={s.note}>
            {cn
              ? "数据反映受访门店的收入构成，无法据此推算吾往的销量或顾客比例。"
              : "Retailer revenue shares cannot establish Wuwang’s customer mix or sales."}
          </p>
        </div>
      </div>
    </Chapter>
  );
}

const portraits: Window[] = [
  [1, 90, 140, 1390, 1390],
  [22, 0, 0, 800, 800],
  [25, 0, 0, 800, 800],
];
function People({ cn, open }: Props) {
  const [index, pick] = useState(0);
  const all = profiles.map((item) => (cn ? item.cn : item.en));
  const [, question, group, need, idea, metric] = all[index];
  return (
    <Chapter n={2} cn={cn} title={cn ? "选首饰的人，会先问什么？" : "What matters when choosing a piece?"}>
      <div className={s.people}>
        <button
          className={s.zoom}
          aria-label={(cn ? "查看造型原图 · " : "View original · ") + all[index][0]}
          onClick={() => open(profiles[index].image - 1)}
        >
          <Plate key={index} area={portraits[index]} />
          <span aria-hidden>＋</span>
        </button>
        <div className={s.reader}>
          <Choices
            name={cn ? "佩戴与选礼场景" : "Shopping occasions"}
            labels={all.map((row) => row[0])}
            value={index}
            onChange={pick}
          />
          <div aria-live="polite">
            <div key={index} className={s.change}>
              <small>
                {group}　/　{cn ? "情境假设" : "Scenario"}
              </small>
              <h4>{question}</h4>
              <p>{need}</p>
              <div className={s.answer}>
                <strong>{cn ? "提案回应" : "Response"}</strong>
                <p>{idea}</p>
              </div>
              <p className={s.note}>
                {cn ? "建议观察　" : "Track　"}
                {metric}
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className={s.caption}>
        {cn
          ? "画像按佩戴场合和购买动机划分，供后续试戴访谈验证。照片为系列造型，问句为场景推演。"
          : "Working profiles for fitting interviews. The images are campaign portraits and the questions are illustrative."}
      </p>
    </Chapter>
  );
}
type Props = { cn: boolean; open: (i: number) => void };
function Position({ cn, open }: Props) {
  return (
    <Chapter
      n={3}
      cn={cn}
      title={cn ? "一个人，也可以是「和鸣」的开始。" : "Harmony can begin with one person."}
    >
      <div className={s.position}>
        <div className={s.thesis}>
          <small>{cn ? "原系列文案" : "Original campaign line"}</small>
          <blockquote lang="zh-CN">
            欢喜和自己的独处
            <br />
            也期待意外的相逢
          </blockquote>
          {!cn && <p>Content in my own company, open to an unexpected meeting.</p>}
          <hr />
          <h4>{cn ? "以发簪为信物，写一场相逢" : "A hairpin carries the story"}</h4>
          <p>
            {cn
              ? "我在剧本里让她独自读书，走进一场合奏，再回到工作的摄影棚。她有自己的生活，也愿意相信浪漫。那支在两个时空出现的发簪，记住了这段相遇。"
              : "I wrote a reader who finds herself in a duet and returns to her studio. She has a life of her own and is open to romance. The hairpin carries the encounter across time."}
          </p>
          <p>
            {cn
              ? "系列定位　/　为有独立审美的女性设计的东方婚嫁首饰。用鸾凤纹样承载相遇的祝愿，也让这份纪念在婚礼之后继续被佩戴。"
              : "Positioning　/　Chinese bridal jewellery for women with a style of their own. The phoenix marks an encounter and can be worn long after the wedding."}
          </p>
        </div>
        <button
          className={s.zoom}
          aria-label={cn ? "查看侧身造型原图" : "View profile portrait"}
          onClick={() => open(6)}
        >
          <Plate area={[7, 65, 894, 1070, 1310]} />
          <span aria-hidden>＋</span>
        </button>
      </div>
    </Chapter>
  );
}

// Frame each original drawing in sheet pixels, leaving the explanatory callouts
// for the full-sheet viewer. The second coordinate set follows the white space.
const drawings: Record<number, { box: [number, number, number]; outline: [number, number][] }> = {
  11: {
    box: [162, 234, 508],
    outline: [
      [190, 315],
      [226, 315],
      [228, 322],
      [233, 315],
      [360, 320],
      [680, 340],
      [675, 420],
      [452, 390],
      [450, 380],
      [370, 412],
      [240, 416],
      [224, 390],
      [224, 664],
      [184, 664],
    ],
  },
  17: {
    box: [186, 253, 410],
    outline: [
      [258, 291],
      [485, 291],
      [508, 323],
      [505, 346],
      [507, 366],
      [508, 391],
      [484, 409],
      [477, 430],
      [524, 463],
      [524, 656],
      [281, 656],
      [281, 457],
      [316, 454],
      [316, 441],
      [262, 425],
    ],
  },
  20: {
    box: [204, 317, 790],
    outline: [
      [478, 380],
      [595, 380],
      [622, 425],
      [668, 425],
      [693, 411],
      [700, 427],
      [700, 1017],
      [490, 1017],
      [490, 546],
      [522, 544],
      [522, 531],
      [475, 528],
    ],
  },
  14: {
    box: [162, 212, 476],
    outline: [
      [194, 239],
      [244, 239],
      [301, 456],
      [400, 514],
      [490, 481],
      [497, 486],
      [508, 482],
      [507, 458],
      [526, 445],
      [552, 239],
      [602, 239],
      [546, 580],
      [476, 619],
      [442, 646],
      [386, 650],
      [325, 597],
      [267, 587],
      [270, 542],
      [212, 535],
    ],
  },
  23: {
    box: [184, 222, 432],
    outline: [
      [215, 240],
      [282, 240],
      [310, 494],
      [413, 515],
      [486, 515],
      [517, 472],
      [522, 455],
      [526, 240],
      [580, 240],
      [580, 598],
      [392, 656],
      [267, 597],
      [259, 533],
      [212, 522],
    ],
  },
};

function Drawing({ id, cn }: { id: number; cn: boolean }) {
  const {
    box: [x, y, size],
    outline,
  } = drawings[id];
  const scale = 100 / plates[id - 1][0];
  return (
    <span className={s.drawing}>
      <img
        src={sheet(id)}
        alt={plates[id - 1][cn ? 1 : 2]}
        width={plates[id - 1][0]}
        height={plates[id - 1][0]}
        draggable={false}
        style={{
          width: (plates[id - 1][0] * 100) / size + "%",
          left: (-100 * x) / size + "%",
          top: (-100 * y) / size + "%",
          clipPath:
            "polygon(" + outline.map(([px, py]) => px * scale + "% " + py * scale + "%").join(",") + ")",
        }}
      />
    </span>
  );
}

function Jewellery({ cn, open }: Props) {
  const [selected, choose] = useState(0);
  const [view, setView] = useState(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  // A wide spread already shows the drawing next to a worn view.
  useEffect(() => {
    const wide = matchMedia("(min-width: 961px)");
    const reset = () => {
      if (wide.matches) setView((v) => v || 1);
    };
    wide.addEventListener("change", reset);
    return () => wide.removeEventListener("change", reset);
  }, []);
  const piece = pieces[selected];
  const [, , , second, third] = cn ? piece.cn : piece.copy;
  const angles = [cn ? "效果图" : "Rendering", second, third];
  const name = cn ? piece.name : piece.en;
  const drawing = piece.images[0];
  const worn = piece.images[view || 1];
  const pick = (i: number) => choose((i + pieces.length) % pieces.length);
  const enlarge = (i: number) => (cn ? "放大查看 · " : "Enlarge · ") + name + " · " + angles[i];
  return (
    <Chapter n={4} cn={cn} title={cn ? "从发间到领口，五种鸾凤。" : "Five ways to wear the phoenix."}>
      <div
        className={s.showcase}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          const next = (selected + (event.key === "ArrowRight" ? 1 : -1) + pieces.length) % pieces.length;
          pick(next);
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("." + s.picker + " button");
          if (Array.from(buttons).includes(event.target as HTMLButtonElement))
            buttons[next].focus({ preventScroll: true });
        }}
      >
        <div className={s.picker} role="group" aria-label={cn ? "选择款式" : "Choose a piece"}>
          {pieces.map((item, i) => (
            <button key={item.name} aria-pressed={i === selected} onClick={() => pick(i)}>
              <span>{cn ? item.name : item.en}</span>
            </button>
          ))}
          <i aria-hidden style={{ transform: "translateX(" + selected * 100 + "%)" }} />
        </div>
        <div
          className={s.book}
          data-drawing={view === 0}
          onTouchStart={(event) => {
            const point = event.touches[0];
            start.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
          }}
          onTouchCancel={() => {
            start.current = null;
          }}
          onTouchEnd={(event) => {
            const from = start.current;
            start.current = null;
            if (!from) return;
            const { clientX, clientY } = event.changedTouches[0];
            const dx = clientX - from.x;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(clientY - from.y) * 1.6)
              pick(selected + (dx < 0 ? 1 : -1));
          }}
        >
          <button
            className={s.wear + " " + s.zoom}
            onClick={() => open(worn - 1)}
            aria-label={enlarge(view || 1)}
          >
            {pieces
              .flatMap((item) => item.images.slice(1))
              .map((id) => (
                <img
                  key={id}
                  aria-hidden={worn !== id}
                  alt={plates[id - 1][cn ? 1 : 2]}
                  draggable={false}
                  loading="lazy"
                  src={sheet(id)}
                />
              ))}
            <span aria-hidden>＋</span>
          </button>
          <button
            className={s.render}
            data-render="true"
            onClick={() => open(drawing - 1)}
            aria-label={enlarge(0)}
          >
            <Drawing key={drawing} id={drawing} cn={cn} />
            <span aria-hidden>＋</span>
          </button>
          <div className={s.angles} role="group" aria-label={cn ? "查看角度" : "Product view"}>
            {[1, 2, 0].map((i) => (
              <button key={i} aria-pressed={view === i} onClick={() => setView(i)}>
                {angles[i]}
              </button>
            ))}
          </div>
          <button className={s.sheetLink} onClick={() => open(drawing - 1)}>
            {cn ? "查看效果图原稿" : "View original rendering"}
            <Arrow angle={-45} size={15} />
          </button>
          <div className={s.description}>
            <div className={s.paging}>
              <small>
                {number(selected + 1)} / {number(pieces.length)}　{cn ? piece.kind : piece.type}
              </small>
              <button aria-label={cn ? "上一款" : "Previous piece"} onClick={() => pick(selected - 1)}>
                <Arrow angle={180} size={19} />
              </button>
              <button aria-label={cn ? "下一款" : "Next piece"} onClick={() => pick(selected + 1)}>
                <Arrow size={19} />
              </button>
            </div>
            <div aria-live="polite" aria-atomic="true" className={s.dossier}>
              {pieces.map((item, i) => {
                const [role, details, text] = cn ? item.cn : item.copy;
                return (
                  <div key={item.name} aria-hidden={i !== selected}>
                    <h4>{cn ? item.name : item.en}</h4>
                    <p>{details}</p>
                    <small>{role}</small>
                    <p>{text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className={s.origin}>
        <div>
          <small>{cn ? "图案溯源　/　设计资料" : "From the archive"}</small>
          <h4>{cn ? "凤眼与牡丹" : "The eye and the peony"}</h4>
          <p>
            {cn
              ? "发簪取鸾凤眼尾的曲线，项链取明代织物中的凤与花。对照手稿和效果图，能看到同一纹样如何适应发髻与颈线。"
              : "The pin takes the curve of the eye. The necklace borrows bird and flower from a Ming textile. The sketches show how each motif follows the wearer."}
          </p>
          <button onClick={() => open(0)}>
            {cn ? "翻阅项目原稿" : "View original sheets"}　/　25 <Arrow size={17} />
          </button>
        </div>
        {(
          [
            [3, 64, 396, 508, 592],
            [4, 574, 919, 498, 580],
            [9, 147, 457, 405, 473],
            [10, 811, 1195, 629, 735],
          ] as Window[]
        ).map((area, i) => (
          <button key={i} onClick={() => open(area[0] - 1)}>
            <Plate area={area} />
            <span>
              {
                (cn
                  ? ["鸾凤纹样", "簪首凤眼", "明代鸾纹", "凤栖花局部"]
                  : ["Motif", "Eye", "Textile", "Peony"])[i]
              }{" "}
              <Arrow size={14} angle={-45} />
            </span>
          </button>
        ))}
      </div>
    </Chapter>
  );
}

const pressGroups = [[0], [1, 2, 3, 4, 5, 6], [7, 8]];
function Press({ cn }: { cn: boolean }) {
  const [group, select] = useState(0);
  const labels = cn ? ["系列海报", "社交组图", "试戴手札"] : ["Poster", "Carousel", "Fitting cards"];
  const briefs = cn
    ? [
        ["一眼看见簪首", "海报把凤首放在人物与题字之间。先让人看到首饰的真实尺度，再读到系列原句。"],
        [
          "从一只凤眼，走到五件首饰",
          "第一张把织物与簪首并排。接下来的五张，每张只讲一款、一个佩戴动作，让读者顺着发间、耳畔、颈间依次看下去。",
        ],
        [
          "让镜子前的选择更简单",
          "一张比较流苏的长短，一张比较项链的弧线。顾客可以挑一张带到试戴镜前，自己试出喜欢的搭配。",
        ],
      ]
    : [
        [
          "Face to face with the pin",
          "The pin sits between the portrait and title, showing its scale before the viewer reads the original line.",
        ],
        [
          "From one eye to five pieces",
          "Begin with textile and pin. Each following frame shows a single piece and gesture as the eye moves from hair to ear to neck.",
        ],
        [
          "Making a choice at the mirror",
          "One card compares the drops, the other the necklaces. Take either to the mirror and try the combinations.",
        ],
      ];
  const images = materials.map(([id, zh, en]) => ({
    title: cn ? zh : en,
    src: archiveRoot + id + ".jpg",
    preview: archiveRoot + id + ".jpg",
  }));
  const gallery = useGallery(images);
  return (
    <Chapter
      n={6}
      cn={cn}
      title={cn ? "一张海报，六帧图文，两张手札。" : "One poster, six frames, two fitting cards."}
    >
      <Choices name={cn ? "选择物料" : "Campaign formats"} labels={labels} value={group} onChange={select} />
      <div className={s.press} data-set={group} key={group}>
        <div className={s.brief}>
          <small>{cn ? "传播延展提案　/　新编物料" : "Campaign proposal　 /　 New work"}</small>
          <h4>{briefs[group][0]}</h4>
          <p>{briefs[group][1]}</p>
        </div>
        <div className={s.designs}>
          {pressGroups[group].map((i) => (
            <figure key={i}>
              <button
                className={s.zoom}
                aria-label={(cn ? "放大查看 · " : "Enlarge · ") + images[i].title}
                onClick={() => gallery.open(i)}
              >
                <img src={images[i].src} loading="lazy" alt={images[i].title} />
                <span aria-hidden>＋</span>
              </button>
              <figcaption>
                <a href={images[i].src} download>
                  {images[i].title}
                  <Arrow size={15} angle={90} />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      {gallery.viewer}
    </Chapter>
  );
}
function Rollout({ cn }: { cn: boolean }) {
  const [step, pick] = useState(0);
  const phases = plan.map((r) => (cn ? r.cn : r.en));
  const [, channel, title, action, metric, formula, response] = phases[step];
  return (
    <Chapter
      n={7}
      cn={cn}
      title={cn ? "从读到故事，到走近镜子。" : "From the first story to the fitting mirror."}
    >
      <Choices
        name={cn ? "推广阶段" : "Campaign phase"}
        labels={phases.map((p) => p[0])}
        value={step}
        onChange={pick}
      />
      <div aria-live="polite">
        <div className={s.plan} key={step}>
          <div>
            <small>{channel}</small>
            <h4>{title}</h4>
            <p>{action}</p>
          </div>
          <div>
            <small>{cn ? "建议观察指标" : "Proposed metric"}</small>
            <h4>{metric}</h4>
            <p>{formula}</p>
            <p>{response}</p>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
function Download({ cn }: { cn: boolean }) {
  return (
    <a className={s.pdf} href={archiveRoot + "wuwang-luanfeng.pdf"} download>
      {cn ? "下载策略提案" : "Download proposal"} <span>{cn ? "PDF" : "PDF · 中文"}</span>
      <Arrow size={16} angle={90} />
    </a>
  );
}
export function Luanfeng() {
  const cn = useLanguage().language === "cn";
  const [start, play] = useState<number | null>(null);
  const originals = useGallery(
    plates.map(([, zh, en], i) => ({ src: sheet(i + 1), preview: sheet(i + 1), title: cn ? zh : en })),
  );
  return (
    <section className={s.collection} id="luanfeng">
      <div className={s.cover} data-art={sheet(13)}>
        <div className={s.coverPhoto}>
          <Plate
            eager
            area={[6, 84, 1230, 1410, 1240]}
            alt={cn ? "有凤来仪，模特将凤簪举至颊边" : "The phoenix hairpin held to the cheek"}
          />
        </div>
        <div className={s.coverCopy}>
          <small>WU WANG</small>
          <h2 lang="zh-CN">鸾凤和鸣</h2>
          <div className={s.plume} aria-hidden>
            <svg
              width="102"
              height="22"
              fill="none"
              viewBox="0 0 102 22"
              stroke="currentColor"
              strokeLinecap="round"
            >
              <path d="M1 11h22c9 0 11-8 17-8 5 0 6 6 2 6-2 0-2-2-2-2m61 4H79c-9 0-11-8-17-8-5 0-6 6-2 6 2 0 2-2 2-2M30 10c11 6 16-2 21-8 5 6 10 14 21 8M51 10c-9 7 0 15 4 7 1-3-2-5-4-7Z" />
            </svg>
          </div>
          <p>
            {cn ? (
              <>
                欢喜和自己的独处
                <br />
                也期待意外的相逢
              </>
            ) : (
              <>
                Luan Feng He Ming
                <br />A collection in five pieces
              </>
            )}
          </p>
          <div className={s.actions}>
            <a href="#jewellery">
              {cn ? "查看五款首饰" : "View jewellery"}
              <Arrow size={16} angle={90} />
            </a>
            <button onClick={() => play(0)} aria-label={cn ? "播放系列短片 02:13" : "Play film 02:13"}>
              {cn ? "播放系列短片" : "Play film"} <span>02:13</span>
            </button>
          </div>
        </div>
      </div>
      <Contents cn={cn} />
      <div className={s.context}>
        <div>
          <small>{cn ? "系列策略制定　 /　 李阳" : "Collection strategy　 /　 Leo Li"}</small>
          <Download cn={cn} />
        </div>
        <p>
          {cn
            ? "我在剧本第二稿里写下「东方+文化+艺术」。落实到这五件婚嫁首饰上，我想拍清楚一个动作。她回头，那支曾在另一个时空遗落的凤簪，已经回到发间。"
            : "In my second draft I described a collection rooted in Chinese art and culture. One gesture brought it into focus. She turns, and the pin she lost in another time is back in her hair."}
        </p>
      </div>
      <Market cn={cn} />
      <People cn={cn} open={originals.open} />
      <Position cn={cn} open={originals.open} />
      <Jewellery cn={cn} open={originals.open} />
      <FilmStory cn={cn} play={play} />
      <Press cn={cn} />
      <Rollout cn={cn} />
      <footer className={s.credits}>
        <div>
          <small>{cn ? "项目资料　/　吾往国风首饰" : "Project archive　 /　 Wuwang"}</small>
          <p>
            {cn
              ? "产品设计、原版图文与摄影来自吾往系列资料。市场回看、情境画像、新编物料和推广测试为本次作品集补充提案。"
              : "Product designs, original copy and photography are from the Wuwang archive. The market review, audience hypotheses, new layouts and tests were prepared for this portfolio."}
          </p>
        </div>
        <div>
          <button onClick={() => originals.open(0)}>
            {cn ? "项目原稿 · 25 张" : "25 original sheets"}
            <Arrow size={15} />
          </button>
          <a target="_blank" rel="noreferrer" href={sources.wechat}>
            {cn ? "微信参考文章" : "WeChat reference"}
            <Arrow size={15} angle={-45} />
          </a>
          <Download cn={cn} />
        </div>
      </footer>
      {originals.viewer}
      {start !== null && <WuwangFilm slug="luanfeng" start={start} close={() => play(null)} />}
    </section>
  );
}

function FilmStory({ cn, play }: { cn: boolean; play: (v: number) => void }) {
  const [i, pick] = useState(0);
  const film = films(cn ? "cn" : "en").find((f) => f.slug === "luanfeng")!;
  const shot = film.shots![i],
    scene = sceneNotes[i];
  const time = number(Math.floor(shot.time / 60)) + ":" + number(shot.time % 60);
  return (
    <Chapter n={5} cn={cn} title={cn ? "一支凤簪，串起两个时空。" : "One hairpin across two worlds."}>
      <div className={s.screen}>
        <button aria-label={cn ? "完整播放鸾凤和鸣" : "Play full film"} onClick={() => play(0)}>
          <img src={film.cover} alt="" loading="lazy" />
          <span>
            <i aria-hidden />
            {cn ? "播放全片" : "Play film"}　02:13
          </span>
        </button>
        <div>
          <small>
            {cn ? "我的工作　/　影片策划、剧本、拍摄创作" : "My role　/　Planning, script and filming"}
          </small>
          <p>
            {cn
              ? "第二稿把故事分成室内阅读、古时相遇、现代影棚和黑幕落版四场。拍摄时，发簪的出现、遗落与归来，让观众在不同的时间里认出同一个人。"
              : "The second draft moves from a reader’s room to an encounter in the past, a present-day studio and closing titles. The pin appears, is lost and returns."}
          </p>
        </div>
      </div>
      <div className={s.script}>
        <Choices
          name={cn ? "剧本与成片" : "Script and screen"}
          labels={film.shots!.map((q) => q.label)}
          value={i}
          onChange={pick}
        />
        <div className={s.scene}>
          <button
            aria-label={(cn ? "从片段播放 · " : "Play scene · ") + shot.label}
            onClick={() => play(shot.time)}
          >
            <img key={shot.still} src={shot.still} alt={shot.label} loading="lazy" />
            <span>
              {time}　{cn ? "从这里看" : "Play scene"} <Arrow size={16} />
            </span>
          </button>
          <div aria-live="polite">
            <div className={s.change} key={i}>
              <small>
                {cn ? "剧本策划案第二稿　 /　 原文节选" : "Second draft　 /　 Translated excerpt"}
              </small>
              <blockquote>{cn ? "「" + scene.line + "」" : "“" + scene.translation + "”"}</blockquote>
              <small>{cn ? "成片镜头" : "On screen"}</small>
              <p>{cn ? scene.cn : scene.en}</p>
            </div>
          </div>
        </div>
      </div>
      <details className={s.ending}>
        <summary>{cn ? "从第二稿到片尾，故事停在哪里？" : "How did the ending change?"}</summary>
        <div>
          <div>
            <small>{cn ? "第二稿 · 黑幕配音设想" : "Draft two · Proposed voice-over"}</small>
            <p>
              {cn
                ? "「是一次书中的离奇遭遇，是一个俏丽佳人的春秋一梦，是一场跨越千年的爱恋。」"
                : "“Was it a strange encounter in a book, a woman’s fleeting dream, a love that spanned a thousand years?”"}
            </p>
          </div>
          <div>
            <small>{cn ? "成片 · 片尾字幕" : "Film · Closing titles"}</small>
            <p>
              {cn
                ? "成片把最后一句话交还给她。「欢喜和自己的独处，也期待意外的相逢。」镜头没有回答谁替她簪上了那支簪。"
                : "The closing titles return to her point of view. She enjoys her own company and remains open to a chance meeting. The film leaves the hand behind the pin unidentified."}
            </p>
            <button onClick={() => play(111)}>
              {cn ? "从回眸看起" : "Play the closing glance"}　01:51 <Arrow size={16} />
            </button>
          </div>
        </div>
      </details>
    </Chapter>
  );
}
