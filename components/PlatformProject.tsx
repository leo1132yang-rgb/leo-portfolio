"use client";
import { ChapterNav } from "@/components/brand/ChapterNav";
import { useWorkEntry } from "@/hooks/useFeatured";
import Link from "@/components/brand/BrandLink";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { Artwork, Section, WorkPage, useGallery, number } from "./brand/Work";
import b from "./brand/Brand.module.css";
import a from "./brand/Work.module.css";
import s from "./brand/Cases.module.css";
import coffee from "./practice/Coffee.module.css";
import { PrivatePreview } from "./brand/PrivatePreview";
type Copy = { cn: string; en: string };

const stages: Array<{ title: Copy; body: Copy }> = [
  {
    title: { cn: "需求梳理", en: "Discovery" },
    body: { cn: "组织结构与使用场景整理", en: "Organisation and use-case mapping" },
  },
  {
    title: { cn: "架构设计", en: "Architecture" },
    body: { cn: "企业微信后台与学习体系规划", en: "WeCom and learning-system planning" },
  },
  {
    title: { cn: "系统搭建", en: "Implementation" },
    body: { cn: "权限、内容、知识库与功能配置", en: "Permissions, content and feature setup" },
  },
  {
    title: { cn: "上线运营", en: "Operations" },
    body: { cn: "日常管理、IT 支持与问题处理", en: "Daily management and IT support" },
  },
  {
    title: { cn: "持续迭代", en: "Iteration" },
    body: { cn: "内容协作、AI 工作流与系统优化", en: "Content, AI workflows and optimisation" },
  },
];

const responsibilities: Copy[] = [
  { cn: "企业微信后台架构与日常管理", en: "WeCom architecture and administration" },
  { cn: "500+ 人线上学习体系搭建", en: "Learning system for 500+ colleagues" },
  { cn: "AI 知识库整理与维护", en: "AI knowledge-base curation" },
  { cn: "视频 / 文章 / 公告内容协作", en: "Video, article and notice coordination" },
  { cn: "IT 问题处理与平台支持", en: "IT troubleshooting and platform support" },
  { cn: "AI 工作流与系统化运营推进", en: "AI workflow and systematic operations" },
];

const deliveries: Copy[] = [
  { cn: "约 500 人企业微信后台架构", en: "WeCom architecture for about 500 people" },
  { cn: "面向 500+ 前线同事的线上学习体系", en: "Online learning for 500+ frontline colleagues" },
  { cn: "AI 知识库与内容整理机制", en: "AI knowledge and content system" },
  { cn: "日常平台管理与 IT 支持流程", en: "Platform administration and IT support process" },
  { cn: "视频 / 文章 / 公告协作机制", en: "Video, article and notice workflow" },
  { cn: "持续迭代的 AI 工作流", en: "Continuously evolving AI workflows" },
];

const selectedProjects = [
  {
    layout: "workspace",
    title: { cn: "企业微信后台架构搭建", en: "WeCom Architecture" },
    body: {
      cn: "按岗位整理常用的办公入口，让同事打开工作台就能找到手头要办的事。",
      en: "Grouped everyday tools by role so colleagues could find the right service for each task.",
    },
  },
  {
    layout: "classroom",
    title: { cn: "线上学习系统", en: "Online Learning System" },
    body: {
      cn: "把入职课程和日常培训分开，方便新人从第一课开始，也方便老同事回来复习。",
      en: "Separated onboarding from ongoing training so new starters could get going and colleagues could revisit a lesson.",
    },
  },
  {
    layout: "knowledge",
    title: { cn: "AI 知识库与运营支持", en: "AI Knowledge & Support" },
    body: {
      cn: "从日常支持里收集同事常问的问题，把分散在文件和公告里的答案整理成可检索的条目。",
      en: "Collected recurring support questions and indexed the answers scattered across documents and notices.",
    },
  },
] as const;

const platformOverviewImage = "/projects/network-platform/enterprise-operation-hub-overview.png";

export function PlatformProject() {
  const { language } = useLanguage(),
    cn = language === "cn";
  const modules = selectedProjects.map((p) => ({
    layout: p.layout,
    title: p.title[language],
    body: p.body[language],
  }));
  const overview = {
    src: platformOverviewImage,
    preview: "/portfolio/platform.webp",
    title: cn ? "企业运营中台架构" : "Operations architecture",
  };
  const { suffix } = useWorkEntry();
  const gallery = useGallery([overview]);
  return (
    <WorkPage
      id="platform"
      intro={
        cn
          ? "我在 CHAMP MVP 从零搭建企业微信后台，负责知识库和日常运营。线上学习体系服务 500 多位前线同事。"
          : "At CHAMP MVP I built the WeCom workspace and manage its knowledge base. The learning system serves over 500 frontline colleagues."
      }
    >
      <section className={s.platform}>
        <Artwork item={overview} open={() => gallery.open(0)} priority />
        <div>
          <p className={b.eyebrow}>WeCom　/　2025 — {cn ? "至今" : "Now"}</p>
          <h2>{cn ? "一处入口，连接团队" : "One place for the whole team"}</h2>
          <p>
            {cn
              ? "新同事从哪里开始？前线团队怎样查资料、找课程？我以这些日常问题为起点，梳理部门、权限和内容，把常用服务放进同一个工作台。"
              : "Where does a new hire start? How does a field team find the right course? I mapped departments, permissions and content around these everyday questions."}
          </p>
          <Link className={b.pill} href={"/cases/wechat-system" + suffix}>
            {cn ? "查看工作台案例" : "Explore the workspace"}
            <Arrow angle={-45} />
          </Link>
        </div>
      </section>
      <div>
        <ChapterNav items={[
          ["modules", "核心模块", "Systems"],
          ["rewards", "积分兑换", "Rewards"],
          ["implementation", "搭建与运营", "Process"],
          ["deliverables", "职责与交付", "Deliverables"],
        ]} />
        <Section id="modules" label="Selected systems" title={cn ? "三个核心模块" : "Core systems"} />
        <div className={s.modules}>
          {modules.map((item) => (
            <article key={item.layout} className={a.rise}>
              <PrivatePreview layout={item.layout} title={item.title} />
              <h3 className={a.title}>{item.title}</h3>
              <p className={a.body}>{item.body}</p>
            </article>
          ))}
        </div>
        <Link href={"/projects/user-operations" + suffix} className={coffee.extension} id="rewards">
          <img src="/portfolio/mvp-coffee.webp" alt="" loading="lazy" data-art="/portfolio/mvp-coffee.webp" />
          <div>
            <small>{cn ? "内部用户运营　/　自研小程序" : "Staff rewards　/　In-house mini program"}</small>
            <h2>{cn ? "内部积分与 MVP Coffee" : "Points and MVP Coffee"}</h2>
            <p>
              {cn
                ? "我在平台内搭建积分系统，用额外奖励鼓励 Agent 交流业务经验，并自研 MVP Coffee 小程序，支持前线兑换与后台核销。"
                : "I built the internal points system and developed MVP Coffee for frontline redemption and staff verification."}
            </p>
          </div>
          <Arrow angle={-45} size={23} />
        </Link>
        <Section id="implementation" label="Process" title={cn ? "搭建与运营" : "From planning to operations"}>
          <p>{cn ? "我的角色　/　网络运营部主管" : "Role　/　Network Operations Lead"}</p>
        </Section>
        <ol className={s.stages}>
          {stages.map((stage, i) => (
            <li key={stage.title.en}>
              <small>{number(i + 1)}</small>
              <h3>{stage.title[language]}</h3>
              <p>{stage.body[language]}</p>
            </li>
          ))}
        </ol>
        <div id="deliverables" className={s.details}>
          {[responsibilities, deliveries].map((group, i) => (
            <details key={i}>
              <summary>
                {i === 0 ? (cn ? "我的职责" : "My responsibilities") : cn ? "交付成果" : "Deliverables"}
              </summary>
              <ul>
                {group.map((item) => (
                  <li key={item.en}>{item[language]}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
      {gallery.viewer}
    </WorkPage>
  );
}
