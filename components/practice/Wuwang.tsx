"use client";

import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../LanguageProvider";
import { useWorkEntry } from "@/hooks/useFeatured";
import { wuwang } from "@/data/wuwang";
import { Arrow } from "../brand/Brand";
import Link from "../brand/BrandLink";
import { WorkPage } from "../brand/Work";
import { Practice } from "./Practice";
import practice from "./Practice.module.css";
import s from "./Wuwang.module.css";

export function Wuwang() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const { suffix } = useWorkEntry();
  const router = useRouter();
  useLayoutEffect(() => {
    // Keep published chapter links working after splitting the case into two films.
    const follow = () => {
      const { hash, search } = location;
      const crown = /^#crown(?:-|$)/.test(hash);
      if (crown || /^#(luanfeng|series-film|market|people|position|jewellery|press|launch)$/.test(hash))
        router.replace(wuwang[Number(crown)].href + search + (["#luanfeng", "#crown"].includes(hash) ? "" : hash));
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [router]);
  return (
    <Practice id="brand-strategy" title={cn ? "吾往国风首饰" : "Wuwang Jewellery"}
      intro={cn ? "同样从传统纹样出发，一次为当代首饰写故事，一次沿着画中的线索，记录一顶明代翟冠的复原。" : "Two readings of historical motifs. A story for a contemporary collection and a documentary tracing the reconstruction of a Ming crown."}>
      <nav className={s.pair} aria-label={cn ? "吾往项目" : "Wuwang projects"}>
        {wuwang.map((work, i) => (
          <Link key={work.href} id={"case-" + work.href.split("/").pop()} href={work.href + suffix}>
            <div className={s.frame} data-art={work.image}>
              <img src={work.image} alt="" fetchPriority="high" />
              <span>0{i+1}　/　{work.label[l]}</span>
              <time>{work.duration}</time>
            </div>
            <h2>{work.title[l]} <Arrow size={24} angle={-45} /></h2>
            <p>{work.role[l]}</p>
          </Link>
        ))}
      </nav>
    </Practice>
  );
}

export function WuwangCase({ index, children }: { index: 0 | 1; children: React.ReactNode }) {
  const { language: l } = useLanguage();
  const work = wuwang[index];
  return (
    <WorkPage id="brand-strategy" title={work.title[l]} section={work.label[l]}
      series={{ current: work.href, entries: wuwang }}>
      <div className={practice.page} data-practice="brand-strategy">{children}</div>
    </WorkPage>
  );
}
