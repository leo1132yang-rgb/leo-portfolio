"use client";

import Link from "@/components/brand/BrandLink";
import { photoWallImages } from "@/data/photoWall";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { Artwork, useGallery } from "./brand/Work";
import b from "./brand/Brand.module.css";
import a from "./brand/Work.module.css";
import s from "./brand/Chapters.module.css";

type View = "all" | "method" | "system" | "personal";

const method = [
  {
    cn: "先了解，再动手",
    en: "Understand before making",
    text: "新同事加入团队，第一天要找谁、上哪门课？搭工作台时，我先从这些小问题开始。",
    translation:
      "Who does a new colleague need to meet? Which course comes first? Those questions shaped the workspace.",
    image: "/portfolio/platform.webp",
    href: "/projects/platform",
  },
  {
    cn: "把想法带到现场",
    en: "Bring the idea into the room",
    text: "在手机上看邀请函和站在会场里看水牌，距离很不一样。年会的黑金色调贯穿两处，文字的大小和顺序则跟着场景变。",
    translation:
      "An invitation on a phone and a sign across a ballroom need different scales. Black and gold carried the same idea between them.",
    image: "/portfolio/dinner.webp",
    href: "/cases/annual-dinner",
  },
  {
    cn: "看成品，也看它怎么用",
    en: "Design for the reader",
    text: "一张课程长图，读者从上往下滑。课程讲什么、适合谁、如何报名，阅读顺序和画面一样重要。",
    translation:
      "As someone scrolls through a course poster, they want to know what they will learn, who it suits and how to sign up. That order guides the design.",
    image: "/portfolio/work/course-09.webp",
    href: "/projects/poster-design/course-posters",
  },
  {
    cn: "把重复的工作交给系统",
    en: "Make room for judgement",
    text: "把常见问题和课程资料整理进知识库，让同事可以自己查找，遇到特殊情况再一起判断。",
    translation:
      "A shared knowledge base makes common questions easier to answer and leaves time to work through exceptions together.",
    image: "/profile/stage-07-network-operations.webp",
    href: "/cases/wechat-system",
  },
];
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
              ? "在工作台、会场和设计稿之间，有四个问题我会反复想。"
              : "Four ideas I return to when working on a platform, preparing an event or laying out a poster."}
        </p>
      </header>
      {(os ? system : method).map((item, i) => (
        <Link href={item.href} prefetch={false} key={item.cn} className={s.entry + " " + a.rise}>
          <small>0{i + 1}</small>
          <figure>
            <img src={item.image} alt="" loading={i < 2 ? "eager" : "lazy"} />
          </figure>
          <div>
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
