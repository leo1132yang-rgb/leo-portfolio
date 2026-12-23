"use client";

import { useEffect, useRef, useState } from "react";
import { films } from "@/data/films";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { number, useGallery } from "../brand/Work";
import { WuwangFilm } from "../VideoProjectsPage";
import s from "./Crown.module.css";

const asset = "/portfolio/strategy/crown/";
const stamp = (time: number) => number(Math.floor(time / 60)) + ":" + number(Math.floor(time % 60));

// Original camera move at 02:30.56, 72 frames at 25 fps. There is no view
// of the reverse. Stop at the two ends of the available arc.
const lastFrame = 71;
function CrownView({ cn }: { cn: boolean }) {
  const node = useRef<HTMLVideoElement>(null);
  const [frame, setFrame] = useState(0);
  const [failed, fail] = useState(false);
  const manual = useRef<number | null>(null);
  const drag = useRef<{ x: number; frame: number } | null>(null);
  useEffect(() => {
    const video = node.current;
    if (!video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.35) {
          video.pause();
          return;
        }
        if (!video.hasAttribute("src")) video.src = asset + "turn.mp4";
        if (!started && !motion.matches && manual.current === null) {
          started = true;
          void video.play().catch(() => {
            /* The poster and manual controls remain available. */
          });
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    const stopMotion = () => {
      if (motion.matches) video.pause();
    };
    motion.addEventListener("change", stopMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stopMotion);
      video.pause();
    };
  }, []);
  const seek = (n: number) => {
    const video = node.current;
    if (!video) return;
    const target = Math.min(lastFrame, Math.max(0, Math.round(n)));
    manual.current = target;
    setFrame(target);
    video.pause();
    if (!video.hasAttribute("src")) video.src = asset + "turn.mp4";
    if (video.readyState) video.currentTime = target / 25;
  };
  return (
    <div className={s.object}>
      <div
        className={s.turn}
        onPointerDown={(event) => {
          if (failed || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, frame };
          seek(frame);
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          seek(
            drag.current.frame +
              ((event.clientX - drag.current.x) * lastFrame) / (event.currentTarget.clientWidth * 0.7),
          );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        {failed ? (
          <img alt={cn ? "明代命妇翟冠复原件" : "Reconstructed ceremonial crown"} src={asset + "side.jpg"} />
        ) : (
          <video
            ref={node}
            poster={asset + "side.jpg"}
            preload="metadata"
            muted
            playsInline
            disablePictureInPicture
            aria-label={
              cn ? "明代命妇翟冠复原件，纪录片实拍" : "Reconstructed crown filmed for the documentary"
            }
            onLoadedMetadata={() => {
              if (manual.current !== null) seek(manual.current);
            }}
            onTimeUpdate={(e) => {
              if (manual.current === null)
                setFrame(Math.min(lastFrame, Math.round(e.currentTarget.currentTime * 25)));
            }}
            onError={() => fail(true)}
          />
        )}
      </div>
      {!failed && (
        <label className={s.angle}>
          <span>{cn ? "斜观" : "Oblique"}</span>
          <input
            aria-label={cn ? "拖动观冠" : "Rotate the crown"}
            type="range"
            min={0}
            max={lastFrame}
            value={frame}
            aria-valuetext={
              cn
                ? "转动进度 " + Math.round((frame / lastFrame) * 100) + "%"
                : Math.round((frame / lastFrame) * 100) + "% of turn"
            }
            onChange={(e) => seek(e.currentTarget.valueAsNumber)}
          />
          <span>{cn ? "正观" : "Front"}</span>
        </label>
      )}
    </div>
  );
}

const details = [
  {
    src: "cloud",
    time: 68,
    cn: [
      "翠云",
      "藏在翟鸟身后的蓝",
      "上百片翠云铺成冠上的底色。先看单片金边里的蓝，再看它们怎样层层叠起，在珠羽之间露出一角。",
    ],
    en: [
      "Clouds",
      "Blue behind the birds",
      "More than a hundred clouds form the ground. Follow the gold edge of a single piece, then find it again between the rows of pearl feathers.",
    ],
  },
  {
    src: "bird",
    time: 75,
    cn: [
      "翟鸟",
      "一只鸟，七次相遇",
      "一只翟鸟平放在案上，珍珠从身体排到尾羽。回到正面，七只翟鸟向两侧展开，长短不同的珠列围出一道弧。",
    ],
    en: [
      "Pheasants",
      "A single bird, repeated seven times",
      "On the workbench, rows of pearls extend from a bird’s body to its tail. On the crown, the seven birds fan out in an arc.",
    ],
  },
  {
    src: "knot",
    time: 111,
    cn: [
      "珠结",
      "画里的留白，成了珠间的空隙",
      "片中把编好的珠结放回画像旁。沿着两侧垂下的珠串看，菱形的转角、花心和空隙，在画上都能找到对应的位置。",
    ],
    en: [
      "Pearl knots",
      "The spaces between pearls",
      "A finished knot is held beside the portrait. Follow the hanging strands to match the diamonds, flower centres and empty spaces to the painting.",
    ],
  },
] as const;

function DetailStudy({ cn, play }: { cn: boolean; play: (seconds: number) => void }) {
  const [index, select] = useState(0);
  const current = details[index];
  const language = cn ? "cn" : "en";
  const [label, title, body] = current[language];
  const plates = details.map((item) => ({
    title: item[language][0] + "　/　" + stamp(item.time),
    src: asset + item.src + ".jpg",
    preview: asset + item.src + ".jpg",
  }));
  const gallery = useGallery(plates, select);
  return (
    <section className={s.room} id="crown-study" aria-labelledby="crown-study-title">
      <Heading
        title={cn ? "一顶冠，三处细看" : "Three details of the crown"}
        label={cn ? "细部图鉴" : "Ornaments"}
        id="crown-study-title"
        n={2}
      />
      <div className={s.atlas}>
        <div className={s.diagram}>
          <div className={s.figure}>
            <div className={s.draft}>
              <img
                src={asset + "diagram.jpg"}
                loading="lazy"
                width="1280"
                height="720"
                alt={cn ? "纪录片中的翟冠分解图" : "Crown diagram from the documentary"}
              />
            </div>
            <div className={s.points} role="group" aria-label={cn ? "选看冠饰细部" : "Choose an ornament"}>
              {details.map((entry, i) => (
                <button type="button" key={entry.src} onClick={() => select(i)} aria-pressed={i === index}>
                  <i aria-hidden />
                  <span>{entry[language][0]}</span>
                </button>
              ))}
            </div>
          </div>
          <small>{cn ? "冠饰分解图　/　纪录片 00:08" : "Crown diagram　/　Film 00:08"}</small>
        </div>
        <div className={s.detail}>
          <button
            className={s.zoom}
            aria-label={(cn ? "放大查看 · " : "Enlarge · ") + label}
            onClick={() => gallery.open(index)}
          >
            <img loading="lazy" key={current.src} src={plates[index].src} alt={title} />
            <span aria-hidden>＋</span>
          </button>
          <div aria-live="polite">
            <div className={s.fade} key={label}>
              <h4>{title}</h4>
              <p>{body}</p>
            </div>
          </div>
          <button className={s.link} onClick={() => play(current.time)}>
            <i aria-hidden />
            {cn ? "看" + label + "片段" : "Watch detail"} <time>{stamp(current.time)}</time>
          </button>
        </div>
      </div>
      {gallery.viewer}
    </section>
  );
}

function Heading({ title, label, id, n }: { title: string; label: string; id: string; n: number }) {
  return (
    <header className={s.heading}>
      <small>
        {number(n)}　/　{label}
      </small>
      <h3 id={id}>{title}</h3>
    </header>
  );
}

function Archive({ cn, play }: { cn: boolean; play: (t: number) => void }) {
  return (
    <section className={s.room} id="crown-archive" aria-labelledby="crown-archive-title">
      <Heading
        n={3}
        label={cn ? "复原档案" : "Exhibition record"}
        title={cn ? "从史氏像，到展柜前" : "From portrait to exhibition"}
        id="crown-archive-title"
      />
      <div className={s.archive}>
        <figure>
          <div className={s.portrait}>
            <img
              src="/portfolio/strategy/portrait.jpg"
              loading="lazy"
              alt={
                cn
                  ? "《临淮侯夫人史氏像》局部，纪录片片头画面"
                  : "Detail of Lady Shi’s portrait in the opening shot"
              }
            />
          </div>
          <figcaption>
            {cn ? "《临淮侯夫人史氏像》局部　·　影片截图" : "Portrait of Lady Shi, detail　·　Film still"}
          </figcaption>
        </figure>
        <div className={s.record}>
          <small>2026.01　 /　{cn ? "中国国家博物馆" : "National Museum of China"}</small>
          <h4>{cn ? "岐阳世泽" : "Qiyang Shize"}</h4>
          <p>
            {cn
              ? "画像里的史氏头戴翟冠，珠串从两侧垂下。吾往以这幅画像为依据，承制了展览中的明代命妇翟冠复原件。"
              : "Pearl strands fall on either side of Lady Shi’s face. Wuwang drew on this portrait to reconstruct the Ming ceremonial crown for the exhibition."}
          </p>
          <dl>
            {(cn
              ? [
                  ["复原用时", "近 100 天"],
                  ["参与制作", "13 位师傅"],
                  ["珍珠用量", "6,900 颗"],
                ]
              : [
                  ["Reconstruction", "Nearly 100 days"],
                  ["Craftspeople", "13"],
                  ["Pearls", "6,900"],
                ]
            ).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button className={s.link} onClick={() => play(153)}>
            {cn ? "查看片尾复原记录" : "See production figures"} <time>02:33</time>
            <Arrow size={16} angle={-45} />
          </button>
        </div>
      </div>
      <footer className={s.credit}>
        <div>
          <small>{cn ? "承制复原与纪录片出品" : "Reconstruction and film"}</small>
          <p>{cn ? "吾往国风首饰" : "Wuwang Jewellery"}</p>
        </div>
        <div>
          <small>{cn ? "我的工作　/　李阳" : "My role　/　Leo Li"}</small>
          <p>
            {cn
              ? "纪录片策划、解说词与字幕、第一版粗剪"
              : "Film planning, narration script, subtitles and first cut"}
          </p>
        </div>
        <a href="#crown">
          {cn ? "回到展首" : "Exhibition start"}
          <Arrow angle={-90} size={15} />
        </a>
      </footer>
    </section>
  );
}

const stops = [
  ["crown-film", "影像导览", "Film"],
  ["crown-study", "细部图鉴", "Details"],
  ["crown-archive", "复原档案", "Archive"],
];

function ExhibitGuide({ cn }: { cn: boolean }) {
  const bar = useRef<HTMLElement>(null);
  const [active, highlight] = useState(0);
  useEffect(() => {
    const targets = stops.map(([id]) => document.getElementById(id)!);
    const sync = () => {
      if (!bar.current) return;
      const edge = bar.current.getBoundingClientRect().bottom + Math.max(44, innerHeight * 0.13);
      let next = 0;
      for (let i = 1; i < targets.length; i++) if (targets[i].getBoundingClientRect().top <= edge) next = i;
      highlight(next);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  return (
    <nav ref={bar} className={s.guide} aria-label={cn ? "展览导览" : "Exhibition guide"}>
      <span>{cn ? "翟冠复原" : "Zhai Crown"}</span>
      {stops.map(([id, zh, en], i) => (
        <a key={id} href={"#" + id} aria-current={active === i ? "location" : undefined}>
          {cn ? zh : en}
        </a>
      ))}
      <a href="#crown" aria-label={cn ? "返回展览封面" : "Back to exhibition cover"}>
        <Arrow size={16} angle={-90} />
      </a>
    </nav>
  );
}

export function Crown() {
  const { language } = useLanguage();
  const cn = language === "cn";
  const film = films(language).find((f) => f.slug === "zhai-crown")!;
  const shots = film.shots!;
  const [index, select] = useState(0);
  const shot = shots[index];
  const [start, show] = useState<number | null>(null);
  const [resume, setResume] = useState(0);
  const position = useRef(0);
  function play(t: number) {
    position.current = t;
    show(t);
  }
  function close() {
    const seconds = position.current;
    setResume(seconds > 2 && seconds < film.duration - 1 ? seconds : 0);
    const next = shots.findIndex((s) => s.time > seconds);
    select(next < 0 ? shots.length - 1 : Math.max(0, next - 1));
    show(null);
  }
  const notes = cn
    ? [
        "开场把《临淮侯夫人史氏像》与复原件放在一起。观众可以带着一个问题进入工坊，画里垂下的珠串是怎样做出来的？",
        "「雕蜡」只有两个字。镜头里，刀尖沿着纹路慢慢走，薄薄一层蜡才退下来。粗剪时，我让这个动作决定镜头停留多久。",
        "蓝色最先抓住视线。镜头从刷子转向镊子，我想让人先看清蓝色如何贴进金色的边框，再记住「点翠」这个名字。",
        "把镜头靠近珠子和针脚。一颗珠子的尺度和整片珠网的尺度放在一起，观众才看得见重复劳动的分量。",
        "最后回到整顶冠。再看一眼开场的画像，刚才那些分散的工序，已经能在同一件作品上找到各自的位置。",
      ]
    : [
        "The opening pairs the portrait of Lady Shi with the reconstruction. A question leads us to the workshop. How were those hanging strings of pearls made?",
        "A line in a process list becomes two hands and a curl of wax under a blade. In the rough cut, the length of the gesture sets the length of the shot.",
        "Blue catches the eye first. Match the narration to the moment a brush touches the material so the viewer can follow the gesture before learning its name.",
        "A close-up shows individual stitches. A wider view reveals a net of pearls. Moving between the two makes the repeated labour visible.",
        "Return to the whole crown. Look back at the portrait and the individual steps now have a place in the finished piece.",
      ];

  return (
    <section id="crown" className={s.exhibit} aria-labelledby="crown-title">
      <div className={s.divider}>
        <small>02　 /　 {cn ? "国博翟冠复原" : "Zhai crown documentary"}</small>
        <a href="#luanfeng">
          {cn ? "返回鸾凤和鸣" : "Back to collection"}
          <Arrow angle={-90} size={15} />
        </a>
      </div>
      <div className={s.hero}>
        <div className={s.intro}>
          <small>{cn ? "中国国家博物馆　·　岐阳世泽" : "National Museum of China　·　Qiyang Shize"}</small>
          <h2 id="crown-title">
            <span>{cn ? "明代命妇" : "Ming dynasty"}</span>
            {cn ? "翟冠复原" : "Zhai Crown"}
          </h2>
          <p>
            {cn
              ? "画里只见正面，冠的侧面如何复原？"
              : "How do you reconstruct a crown in the round from a painted portrait?"}
          </p>
          <div className={s.watch}>
            <button onClick={() => play(0)}>
              <i aria-hidden />
              {cn ? "观看纪录片" : "Watch film"}
              <time>{stamp(film.duration)}</time>
            </button>
            {resume > 0 && (
              <button onClick={() => play(resume)}>
                {cn ? "继续观看" : "Resume"} <time>{stamp(resume)}</time>
              </button>
            )}
          </div>
        </div>
        <CrownView cn={cn} />
      </div>
      <ExhibitGuide cn={cn} />
      <section className={s.room} id="crown-film" aria-labelledby="crown-film-title">
        <Heading
          n={1}
          id="crown-film-title"
          label={cn ? "影像导览" : "Film guide"}
          title={cn ? "从画像到成冠" : "From painting to crown"}
        />
        <div className={s.projection}>
          <button
            className={s.screen}
            aria-label={(cn ? "从这里播放 · " : "Play from ") + shot.label}
            onClick={() => play(shot.time)}
          >
            {shots.map((item, i) => (
              <img key={item.time} loading="lazy" src={item.still} alt="" aria-hidden={i !== index} />
            ))}
            <i aria-hidden />
            <span>
              <time>{stamp(shot.time)}</time> / {stamp(film.duration)}
            </span>
          </button>
          <div className={s.chapters} role="group" aria-label={cn ? "纪录片分镜" : "Film scenes"}>
            {shots.map((item, i) => (
              <button
                key={item.time}
                aria-label={item.label}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                <time>{stamp(item.time)}</time>
                <span>{item.label}</span>
                <Arrow angle={180} size={16} />
              </button>
            ))}
          </div>
        </div>
        <div className={s.director}>
          <div>
            <small>{cn ? "创作手记　/　李阳" : "Editing notes　/　Leo Li"}</small>
            <p>
              {cn
                ? "我用考据、工艺、入展三个段落组织全片。写解说词和做第一版粗剪时，我一直在判断，哪一步需要解释，哪一步只要把镜头多停一会儿。"
                : "I structured the film around research, craft and exhibition. While writing and assembling the first cut I kept asking when a process needed words and when a shot simply needed more time."}
            </p>
          </div>
          <div aria-live="polite" className={s.note}>
            <div className={s.fade} key={index}>
              <h4>
                {
                  (cn
                    ? ["画里的珠串", "让刀尖决定节奏", "看见蓝色之前", "一颗珠与一张网", "回看第一幅画"]
                    : [
                        "Painted pearls",
                        "The pace of the blade",
                        "Before the blue",
                        "A bead and a net",
                        "Back to the painting",
                      ])[index]
                }
              </h4>
              <p>{notes[index]}</p>
            </div>
            <button className={s.link} onClick={() => play(shot.time)}>
              {cn ? "从这里播放" : "Play from here"} <Arrow size={17} />
            </button>
          </div>
        </div>
      </section>
      <DetailStudy cn={cn} play={play} />
      <Archive cn={cn} play={play} />
      {start !== null && (
        <WuwangFilm
          slug="zhai-crown"
          start={start}
          onPosition={(time) => {
            position.current = time;
          }}
          close={close}
        />
      )}
    </section>
  );
}
