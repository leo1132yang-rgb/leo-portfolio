"use client";

import Link from "@/components/brand/BrandLink";
import { methodHref, workMethods } from "@/data/workMethods";
import { photoWallImages } from "@/data/photoWall";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { Artwork, useGallery } from "./brand/Work";
import b from "./brand/Brand.module.css";
import a from "./brand/Work.module.css";
import s from "./brand/Chapters.module.css";

type View = "all" | "method" | "system" | "personal";

const system = [
  {
    cn: "收集",
    en: "Input",
    text: "同事常问的问题、活动拍回来的照片、培训用的课件，都是工作资料的起点。",
    translation:
      "Questions from colleagues, photographs from events and training materials all become source material.",
    image: "/portfolio/work/dinner-5.webp",
    href: "/cases/annual-dinner",
  },
  {
    cn: "协作",
    en: "Process",
    text: "按照部门和角色设置企业微信权限。课程放进线上课堂，常用资料整理进 AI 知识库。",
    translation:
      "Departments and roles guide WeCom permissions. Courses go in the online classroom, reference material in the AI knowledge base.",
    image: "/portfolio/platform.webp",
    href: "/projects/platform",
  },
  {
    cn: "发布",
    en: "Output",
    text: "同一场活动的素材，用在预告、会场物料和回顾短片里，分别承担不同的任务。",
    translation:
      "A campaign preview, signage and a highlights film draw on the same event but tell different parts of its story.",
    image: "/portfolio/work/01_event_highlight_annual_meeting_cover.webp",
    href: "/projects/videos",
  },
  {
    cn: "归档",
    en: "Archive",
    text: "散场后，按演出、人像和合影整理照片。下次写文章、做回顾时，团队可以直接找到要用的镜头。",
    translation:
      "I organise photographs by performance, portrait and group shot so the team can find them for future articles and recaps.",
    image: "/portfolio/work/dinner-10.webp",
    href: "/cases/annual-dinner",
  },
];

export function PersonalSide({ view = "all" }: { view?: View }) {
  const { language } = useLanguage();
  const cn = language === "cn",
    os = view === "system";
  if (view === "personal" || view === "all") return <Pocket />;
  const entries = os
    ? system.map((item) => ({ ...item, id: undefined, caption: "" }))
    : workMethods.map((item) => ({
        ...item,
        id: "method-" + item.id,
        caption: item.label[language] + "　 /　 " + item.project[language],
        href: methodHref(item, "notes"),
      }));
  return (
    <>
      <header className={a.mast + " " + b.reveal}>
        <div>
          <p className={b.eyebrow}>{os ? "Systems" : "Practice"}</p>
          <h1>{os ? "Leo OS" : cn ? "我的工作方式" : "How I work"}</h1>
        </div>
        <p>
          {os
            ? cn
              ? "从一张照片到一个共享资料库，我这样整理团队日常需要的内容和工具。"
              : "How I organise everyday material for the team, from a single photograph to a shared library."
            : cn
              ? "从会场的掌声到新同事的第一堂课，四次选择，写下我当时的考虑。"
              : "Four decisions, from photographing a ballroom to helping a new colleague find their first lesson."}
        </p>
      </header>
      {entries.map((item, i) => (
        <Link
          id={item.id}
          href={item.href}
          prefetch={false} key={item.cn} className={s.entry + " " + a.rise}>
          <small>0{i + 1}</small>
          <figure>
            <img data-art={item.image} src={item.image} alt="" loading={i < 2 ? "eager" : "lazy"} />
          </figure>
          <div>
            {item.caption && <small>{item.caption}</small>}
            <h2 className={a.title}>{item[language]}</h2>
            <p className={a.body}>{cn ? item.text : item.translation}</p>
          </div>
          <Arrow angle={-45} size={26} />
        </Link>
      ))}
    </>
  );
}

function Pocket() {
  const cn = useLanguage().language === "cn";
  const frames = [
    { id: 28, place: "Maldives" },
    { id: 26, place: "Tiger Leaping Gorge" },
    { id: 9, place: "Macao" },
  ].map(({ id, place }) => {
    const image = photoWallImages[id - 1];
    return { src: image.src, preview: image.thumbnailSrc, title: cn ? image.location : place, meta: image.date };
  });
  const gallery = useGallery(frames);
  return (
    <>
      <header className={a.mast + " " + b.reveal}>
        <div>
          <p className={b.eyebrow}>Off the clock</p>
          <h1>Leo Pocket</h1>
        </div>
        <p>
          {cn
            ? "游泳、散步、看展，出门总想带一台相机。这里收着几张路上的照片，也记下一些想做的小事。"
            : "Swimming, walks and exhibitions, usually with a camera nearby. A few photographs from the road and things on my mind."}
        </p>
      </header>
      <div className={s.pocket}>
        {frames.map((frame, i) => (
          <figure key={frame.src}>
            <Artwork item={frame} open={() => gallery.open(i)} priority={i === 0} />
            <figcaption>
              {frame.title}　/　{frame.meta}
            </figcaption>
          </figure>
        ))}
      </div>
      <section className={s.notes + " " + a.rise}>
        <p className={b.eyebrow}>{cn ? "我的清单" : "On my list"}</p>
        <ul>
          {(cn
            ? ["学游泳，接着考潜水证", "想买一台哈苏胶片机", "继续打磨个人网站，整理项目档案"]
            : [
                "Learn to swim, then get certified to dive",
                "Pick up a Hasselblad film camera",
                "Keep refining this site and organising the project archive",
              ]
          ).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {gallery.viewer}
    </>
  );
}
