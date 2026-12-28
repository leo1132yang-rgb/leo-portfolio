"use client";
import { ChapterNav } from "@/components/brand/ChapterNav";
import Link from "@/components/brand/BrandLink";
import { Arrow, BrandHeader, BrandFooter } from "./brand/Brand";
import b from "./brand/Brand.module.css";
import { eventIndex, eventTypes } from "@/data/eventIndex";
import { useState } from "react";
import { relatedHref } from "@/data/readingPaths";
import { useWorkEntry } from "@/hooks/useFeatured";
import { useLanguage } from "./LanguageProvider";

import { Artwork, Section, WorkPage, useGallery, number } from "./brand/Work";

import a from "./brand/Work.module.css";
import s from "./brand/Cases.module.css";
import { PrivatePreview } from "./brand/PrivatePreview";
export function CaseIndex({ showPlatform }: { showPlatform: boolean }) {
  const cn = useLanguage().language === "cn";
  return (
    <div className={b.frame}>
      <BrandHeader page="projects" />
      <main className={b.wrap + " " + a.work}>
        <div className={a.bar}>
          <Link href="/projects">
            <Arrow angle={180} size={17} />
            {cn ? "返回项目作品" : "Back to Work"}
          </Link>
        </div>
        <div className={a.mast}>
          <h1>{cn ? "精选案例" : "Selected cases"}</h1>
        </div>
        <div className={s.caseIndex}>
          {[
            {
              path: "wechat-system",
              title: cn ? "企业微信后台搭建" : "WeCom workspace",
              image: "/portfolio/platform.webp",
            },
            ...eventIndex.map((item) => ({
              path: item.slug,
              title: item.type === "live" ? item.title[cn ? "cn" : "en"] : item.name[cn ? "cn" : "en"],
              image: item.image,
              category: eventTypes[item.type][cn ? "cn" : "en"],
            })),
          ]
            .slice(showPlatform ? 0 : 1)
            .map((item) => (
              <Link key={item.path} href={"/cases/" + item.path}>
                <img data-art={item.image} alt="" src={item.image} loading="lazy" />
                {"category" in item && <p className={b.eyebrow}>{item.category}</p>}
                <h2 className={a.title}>
                  {item.title}
                  <Arrow angle={-45} />
                </h2>
              </Link>
            ))}
        </div>
      </main>
      <BrandFooter />
    </div>
  );
}
const modules = [
  [
    "workspace",
    "终端办公系统",
    "Workspace",
    "按日常任务整理常用服务，让同事从工作台开始一天的工作。",
    "Group everyday services by task so colleagues can start the day from one screen.",
  ],
  [
    "knowledge",
    "AI 知识库",
    "AI knowledge base",
    "把日常问题和业务资料整理成可检索的知识，方便同事查询。",
    "Organise frequently asked questions and reference material for faster lookup.",
  ],
  [
    "classroom",
    "线上课堂",
    "Online classroom",
    "集中发布培训内容，让前线同事可以随时回到课堂，重看课程。",
    "Bring training together so frontline staff can revisit a course whenever they need it.",
  ],
  [
    "honours",
    "同事荣誉",
    "Honours",
    "为团队荣誉留出独立页面，集中展示同事的成绩。",
    "Give the team a dedicated space to recognise achievements.",
  ],
  [
    "onboarding",
    "新人入职",
    "Onboarding",
    "整理新同事第一天会用到的入职信息和学习资源。",
    "Collect first-day information and learning resources for new colleagues.",
  ],
  [
    "documents",
    "文件直达",
    "File hub",
    "把分散的日常文件集中起来，减少来回翻找聊天记录的时间。",
    "Put documents in one place to save searching through group chats.",
  ],
] as const;
export function WechatCase() {
  const cn = useLanguage().language === "cn";
  const [active, select] = useState(0);
  const items = modules.map(([layout, title, en, body, desc]) => ({
    layout,
    title: cn ? title : en,
    body: cn ? body : desc,
  }));
  return (
    <WorkPage
      id="platform"
      section="Case study　/　WeCom"
      title={cn ? "企业微信后台搭建" : "WeCom workspace"}
      intro={
        cn
          ? "课程、文件和团队消息原本分散在不同地方。我把它们整理进六个入口，供约 500 名同事日常使用。"
          : "Courses, files and team news were scattered across different channels. I brought them into six connected views for around 500 colleagues."
      }
    >
      <section className={s.wechat}>
        <div className={s.switcher}>
          {items.map((item, i) => (
            <button key={item.layout} onClick={() => select(i)} aria-pressed={i === active}>
              <small>{number(i + 1)}</small>
              {item.title}
            </button>
          ))}
        </div>
        <div className={s.screen} key={active} aria-live="polite">
          <PrivatePreview layout={items[active].layout} title={items[active].title} />
          <p className={a.body}>{items[active].body}</p>
        </div>
      </section>
      <Section label="Behind the workspace" title={cn ? "工作台背后" : "Behind the workspace"} />
      <div className={s.modules}>
        {[
          [
            "组织与权限",
            "People and access",
            "我先梳理部门与人员关系，搭建通讯录和权限架构，让不同岗位的同事找到对应的服务。",
            "I mapped departments and roles to build the directory and configure access to services.",
          ],
          [
            "课程与内容",
            "Learning and content",
            "和团队一起整理课程、文章与公告，区分需要及时推送的消息和适合长期查阅的资料。",
            "I worked with the team to separate time-sensitive notices from courses and articles people return to.",
          ],
          [
            "日常支持",
            "Daily support",
            "上线后，我负责后台维护、日常 IT 支持和知识库更新，根据同事反馈调整入口和内容。",
            "After launch I maintained the platform, provided IT support and updated the knowledge base in response to feedback.",
          ],
        ].map(([title, en, body, desc]) => (
          <div className={a.rise} key={en}>
            <h3 className={a.title}>{cn ? title : en}</h3>
            <p className={a.body}>{cn ? body : desc}</p>
          </div>
        ))}
      </div>
    </WorkPage>
  );
}
export function DinnerCase() {
  const { suffix } = useWorkEntry();
  const cn = useLanguage().language === "cn";
  const photo = (n: number, title: string) => ({
    src: "/cases/annual-dinner/04_selected-assets/photo (" + n + ").JPG",
    preview: n === 1 ? "/portfolio/dinner.webp" : "/portfolio/work/dinner-" + n + ".webp",
    title,
  });
  const items = [
    photo(1, cn ? "年会晚宴现场" : "The ballroom"),
    {
      src: "/cases/annual-dinner/02_key-visual/打卡位2.jpg",
      preview: "/portfolio/work/set.webp",
      title: cn ? "主视觉与打卡位" : "Photo backdrop",
    },
    {
      src: "/cases/annual-dinner/03_promotion-materials/同事邀请函.png",
      preview: "/portfolio/work/invite.webp",
      title: cn ? "同事邀请函" : "Invitation",
    },
    {
      src: "/cases/annual-dinner/03_promotion-materials/水牌带二维码.png",
      preview: "/portfolio/work/sign.webp",
      title: cn ? "现场水牌" : "Venue signage",
    },
    photo(5, cn ? "舞台表演" : "On stage"),
    photo(14, cn ? "现场人像" : "Portrait"),
    photo(10, cn ? "团队合影" : "Team photograph"),
  ];
  const gallery = useGallery(items);
  const asset = (i: number) => (
    <figure key={items[i].src} className={a.rise}>
      <Artwork item={items[i]} open={() => gallery.open(i)} />
      <figcaption>{items[i].title}</figcaption>
    </figure>
  );
  return (
    <WorkPage
      id="brand-events"
      event="annual-dinner"
      section="Case study　/　CHAMP MVP"
      title={cn ? "CHAMP MVP 年会" : "CHAMP MVP dinner"}
      intro={
        cn
          ? "从第一张邀请函到散场前的合影，我参与了年会的视觉整理、流程协同、现场拍摄与后期素材归档。"
          : "From the first invitation to the last group portrait, I worked on the visual materials, helped coordinate the evening and documented the event."
      }
    >
      <Artwork item={items[0]} open={() => gallery.open(0)} className={s.hall} priority />
      <div>
        <ChapterNav items={[
          ["dinner-print", "视觉物料", "Identity"],
          ["dinner-photos", "活动摄影", "Photography"],
          ["dinner-film", "年会影像", "Film"],
        ]} />
        <Section id="dinner-print" label="01　/　Identity" title={cn ? "从邀请函到现场" : "From print to place"}>
          <p>
            {cn
              ? "邀请函、水牌和合影背景用了同一组黑金色调。来宾在手机上收到的第一份视觉印象，延续到了晚宴现场。"
              : "The invitation, signage and photo backdrop shared a black and gold palette, carrying the first impression on guests’ screens into the ballroom."}
          </p>
        </Section>
        <div className={s.print}>{[1, 2, 3].map(asset)}</div>
        <Section id="dinner-photos" label="02　/　Photography" title={cn ? "晚宴当晚" : "The evening"}>
          <p>
            {cn
              ? "跟着晚宴流程，我在舞台、打卡位和席间寻找镜头。活动结束后，再将演出、人像和团队合影分类整理，留作日后的传播素材。"
              : "I followed the evening between the stage, portrait area and tables. Afterwards I organised the performances, portraits and group photographs for future use."}
          </p>
        </Section>
        <div className={s.evening}>{[4, 5, 6].map(asset)}</div>
        <Link href={relatedHref("/projects/videos#film-champ-dinner", "dinner", suffix)} className={s.dinnerFilm} id="dinner-film">
          <img src="/portfolio/chapters/champ-dinner-2.webp" alt="" loading="lazy" />
          <div>
            <small>CHAMP MVP　/　03:07</small>
            {cn ? "观看晚宴现场短片" : "Watch the gala film"}
          </div>
          <Arrow angle={-45} size={23} />
        </Link>
      </div>
      {gallery.viewer}
    </WorkPage>
  );
}
