"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/brand/BrandLink";
import { eventIndex, eventTypes } from "@/data/eventIndex";
import { useWorkEntry } from "@/hooks/useFeatured";
import { useLanguage } from "./LanguageProvider";
import { Arrow } from "./brand/Brand";
import { WorkPage, number } from "./brand/Work";
import b from "./brand/Brand.module.css";
import s from "./brand/Events.module.css";

export function BrandEventsProjects() {
  const { suffix } = useWorkEntry();
  const { language } = useLanguage(),
    cn = language === "cn";
  const router = useRouter();
  useEffect(() => {
    function followLegacyLink() {
      const hash = location.hash.slice(1).toLowerCase();
      if (hash === "futu" || hash === "okx") router.replace("/cases/" + hash);
    }
    followLegacyLink();
    window.addEventListener("hashchange", followLegacyLink);
    return () => window.removeEventListener("hashchange", followLegacyLink);
  }, [router]);
  return (
    <WorkPage
      id="brand-events"
      intro={
        cn
          ? "一次年会的现场记录，两份金融品牌展览提案，还有三个虚构小品牌的快闪空间。选一场活动，沿着来宾的路线逛一圈。"
          : "One annual dinner, two financial exhibition studies and three fictional pop-ups. Pick an event and follow a visitor through the space."
      }
    >
      <nav className={s.collection} aria-label={cn ? "活动案例" : "Event projects"}>
        {eventIndex.map((item, i) => (
          <Link
            key={item.slug}
            id={"case-" + item.slug}
            href={"/cases/" + item.slug + suffix}
            className={s.card + " " + b.approach}
            data-type={item.type}
          >
            <figure data-art={item.image}>
              <img src={item.image} loading={i === 0 ? "eager" : "lazy"} alt="" />
            </figure>
            <div>
              <small>
                {number(i + 1)}　/　{eventTypes[item.type][language]}
              </small>
              <h2>{item.name[language]}</h2>
              <p>{item.title[language]}</p>
              <Arrow angle={-45} size={25} />
            </div>
          </Link>
        ))}
      </nav>
    </WorkPage>
  );
}
