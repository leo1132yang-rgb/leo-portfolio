"use client";

import type { ReactNode } from "react";
import { useWorkEntry } from "@/hooks/useFeatured";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/brand/BrandLink";
import { Arrow } from "@/components/brand/Brand";
import { number, WorkPage } from "@/components/brand/Work";
import { collectionsIntro, studies, studyList, studyHref, type Brand, type Collection } from "@/data/studio";
import s from "./Studio.module.css";

const brandNames = { wujian: "WUJIAN", slope: "SLOPE 07", moss: "MOSS HOUR" };
const mast = { identity: "Identity studies", content: "The editorial desk", "ai-lab": "Creative computing" };

export function StudioIndex({ collection }: { collection: Collection }) {
  const { suffix } = useWorkEntry();
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const lab = collection === "ai-lab",
    editorial = collection === "content";
  return (
    <WorkPage id={collection} intro={collectionsIntro[collection][l]}>
      <section className={s.shelf} data-edition={collection}>
        <div className={s.colophon}>
          <span>{mast[collection]}　/　01 — 03</span>
          <span>
            {lab
              ? cn
                ? "本地交互实验"
                : "Local demos"
              : cn
                ? "独立概念作品 · 虚构品牌"
                : "Independent studies · Fictional brands"}
          </span>
        </div>
        <div className={s.plates}>
          {studyList(collection).map((item, i) => (
            <Link className={s.plate} id={item.slug} href={studyHref(item) + suffix} key={item.slug}>
              <div className={s.picture} data-art={item.image}>
                <img src={item.image} alt="" fetchPriority={i === 0 ? "high" : "auto"} />
              </div>
              <div className={s.caption}>
                <div>
                  <span className={s.tag}>
                    {number(i + 1)}　/　{item.label[l]}
                  </span>
                  <h2>{item.title[l]}</h2>
                  {editorial && <p>{item.intro[l]}</p>}
                  {lab && <p>{["K-means", "Prompt builder", "TF–IDF"][i]}</p>}
                </div>
                <Arrow angle={-45} size={26} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </WorkPage>
  );
}

export function StudioDetail({ entry, children }: { entry: (typeof studies)[number]; children: ReactNode }) {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const { collection, slug } = entry;
  const kind =
    collection === "ai-lab" ? (cn ? "本地实验" : "Local demo") : cn ? "虚构品牌" : "Fictional brand";
  const entries = studyList(collection).map((item) => ({ ...item, href: studyHref(item) }));
  return (
    <WorkPage
      id={collection}
      section={kind + "　/　" + entry.label[l]}
      title={entry.title[l]}
      intro={entry.intro[l]}
      series={{ current: studyHref(entry), entries }}
    >
      <div className={s.study} key={slug}>
        {children}
      </div>
      {entry.collection !== "ai-lab" && <Related brand={entry.slug} from={entry.collection} />}
    </WorkPage>
  );
}

export function Related({
  brand,
  from,
}: {
  brand: Brand;
  from: "identity" | "content" | "events" | "campaign" | "audience";
}) {
  const cn = useLanguage().language === "cn";
  const links = [
    ...(brand === "slope"
      ? [["campaign", "/projects/integrated-marketing/slope", cn ? "试饮排期与预算" : "Tasting plan"]]
      : []),
    ...(brand === "moss"
      ? [["audience", "/projects/user-operations/moss", cn ? "试香回访提案" : "Follow-up proposal"]]
      : []),
    ["identity", "/projects/identity/" + brand, cn ? "品牌视觉系统" : "Visual identity"],
    ["content", "/projects/content/" + brand, cn ? "内容运营样稿" : "Editorial sample"],
    ["events", "/cases/" + brand, cn ? "线下活动提案" : "Event proposal"],
  ];
  return (
    <nav className={s.related} aria-label={cn ? "同一品牌" : "Related work"}>
      <span className={s.tag}>
        {brandNames[brand]}　/　{cn ? "同一品牌" : "Related work"}
      </span>
      {links
        .filter(([key]) => key !== from && !(brand === "wujian" && key === "events"))
        .map(([key, href, label]) => (
          <Link key={key} href={href}>
            {label}
            <Arrow angle={-45} />
          </Link>
        ))}
    </nav>
  );
}
