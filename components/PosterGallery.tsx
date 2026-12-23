"use client";
import { useWorkEntry } from "@/hooks/useFeatured";
import Link from "@/components/brand/BrandLink";
import type { PosterItem } from "@/data/posterCollections";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { Artwork, Section, WorkPage, useGallery, number } from "./brand/Work";
import a from "./brand/Work.module.css";
import s from "./brand/Print.module.css";

const groups = {
  event: {
    cn: "活动与广告",
    en: "Campaigns",
    href: "/projects/poster-design/event-ad-posters",
    picks: [16, 17, 18],
  },
  course: {
    cn: "课程推广",
    en: "Courses",
    href: "/projects/poster-design/course-posters",
    picks: [12, 9, 14],
  },
};
type Group = keyof typeof groups;
const campaignNames = [
  ["荣耀庆典", "Awards celebration"],
  ["香港研学游", "Hong Kong study tour"],
  ["瑞士之旅", "Switzerland"],
  ["海上之旅", "Harbour cruise"],
  ["团队活动", "Team event"],
  ["扬帆启航", "Setting sail"],
  ["赛马活动", "Horse racing"],
  ["价值", "Value"],
  ["植物护肤", "Botanical purity"],
  ["水润平衡", "Pure balance"],
  ["抹茶", "Matcha still"],
  ["智能腕表", "Move smart"],
  ["家居音响", "Home resonance"],
  ["无线充电", "Power form"],
  ["像素汽水", "Pixel fizz"],
  ["无线耳机", "Air motion"],
  ["剩余", "Leftovers"],
  ["塑料之海", "A sea of plastic"],
  ["等待敲门声", "Waiting for a knock"],
  ["茧", "Cocoon"],
  ["把灵感传播出去", "Sharing inspiration"],
  ["跨年盛典", "New Year gala"],
  ["未来创想季", "Future ideas"],
  ["婚礼视觉", "Wedding stationery"],
  ["团建活动", "Team building"],
];
function slide(item: PosterItem, i: number, group: Group, cn: boolean) {
  const course = group === "course";
  return {
    src: item.readerSrc ?? item.src,
    preview: item.previewSrc,
    title:
      !course && campaignNames[i]
        ? campaignNames[i][cn ? 0 : 1]
        : (cn ? "课程海报" : "Course poster") + " " + number(i + 1),
    tall: course && i < 7,
    format: course
      ? "course"
      : [0, 2, 3, 4, 5, 6].includes(i)
        ? "banner"
        : i >= 21 && i <= 24
          ? "kit"
          : "poster",
  };
}

export function PosterDesignLanding({
  eventPosters,
  coursePosters,
}: {
  eventPosters: PosterItem[];
  coursePosters: PosterItem[];
}) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const plates = ([8, 11, 15, 17, 18, 19] as const)
    .filter((i) => eventPosters[i])
    .map((i) => slide(eventPosters[i], i, "event", cn));
  const { suffix } = useWorkEntry();
  const gallery = useGallery(plates);
  return (
    <WorkPage
      id="poster-design"
      intro={
        cn
          ? "从一张产品广告到一整套课程长图，按活动与课程分成两组。也可以直接翻看下方的精选作品。"
          : "Two collections, from product campaigns to long-form course guides. Browse a series or open the selection below."
      }
    >
      <div className={s.sets}>
        {(["event", "course"] as const).map((group) => {
          const config = groups[group],
            items = group === "event" ? eventPosters : coursePosters;
          return (
            <Link className={s.book} href={config.href + suffix} key={group}>
              <div className={s.spread}>
                {config.picks.map((i) => items[i] && <img alt="" key={i} src={items[i].previewSrc} />)}
              </div>
              <div className={s.label}>
                <h2 className={a.title}>{config[language]}</h2>
                <span>
                  {items.length} {cn ? "件作品" : "works"}
                </span>
                <Arrow angle={-45} size={25} />
              </div>
            </Link>
          );
        })}
      </div>
      <Section label="Selection" title={cn ? "精选海报" : "Selected posters"} />
      <div className={s.plates}>
        {plates.map((item, i) => (
          <figure className={a.rise} key={item.src}>
            <Artwork item={item} open={() => gallery.open(i)} />
            <figcaption>{item.title}</figcaption>
          </figure>
        ))}
      </div>
      {gallery.viewer}
    </WorkPage>
  );
}
export function PosterCollectionPage({ items, group }: { items: PosterItem[]; group: Group }) {
  const { language } = useLanguage(),
    cn = language === "cn",
    course = group === "course";
  const originals = items.map((item, i) => slide(item, i, group, cn));
  const order = course ? ["course"] : ["poster", "kit", "banner"];
  const slides = order.flatMap((format) => originals.filter((item) => item.format === format));
  const { suffix } = useWorkEntry();
  const gallery = useGallery(slides);
  return (
    <WorkPage
      id="poster-design"
      section={"Print　/　" + groups[group].en}
      title={groups[group][language] + (cn ? "海报" : " posters")}
      intro={
        cn
          ? course
            ? "课程招募、主题讲座与学习计划。长图打开后可以直接上下滚动阅读。"
            : "从活动横幅到产品广告与公益海报。点开任一张，可左右翻看整组作品。"
          : course
            ? "Course announcements, talks and training programmes. Scroll through longer pieces in the viewer."
            : "Event banners, product campaigns and public interest posters. Open a piece to browse the collection."
      }
    >
      <div className={s.switcher}>
        <div className={a.tabs}>
          {(["event", "course"] as const).map((key) => (
            <Link
              key={key}
              href={groups[key].href + suffix}
              aria-current={key === group ? "page" : undefined}
            >
              {groups[key][language]}
            </Link>
          ))}
        </div>
        <span>
          {items.length} {cn ? "件作品" : "works"}
        </span>
      </div>
      {order.map((format) => {
        const subset = slides.filter((item) => item.format === format);
        if (!subset.length) return null;
        return (
          <section key={format}>
            {format === "kit" && (
              <Section label="Event identity" title={cn ? "活动物料" : "Event graphics"} />
            )}
            {format === "banner" && <Section label="Wide format" title={cn ? "活动横幅" : "Banners"} />}
            <div className={s.index} data-format={format}>
              {subset.map((item) => {
                const i = slides.indexOf(item);
                return (
                  <figure key={item.src} className={a.rise}>
                    <Artwork item={item} priority={i < 4} open={() => gallery.open(i)} />
                    <figcaption>
                      {!course && <small>{number(i + 1)}　</small>}
                      {item.title}
                      {item.tall && <span>{cn ? "长图" : "Scroll"}</span>}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        );
      })}
      {gallery.viewer}
    </WorkPage>
  );
}
