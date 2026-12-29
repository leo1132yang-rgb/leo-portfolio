"use client";

import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { LeoHero } from "@/components/LeoHero";
import { useLanguage } from "@/components/LanguageProvider";
import { SelectedWork } from "@/components/ProjectsIndex";
import { Arrow, BrandFooter, BrandHeader } from "@/components/brand/Brand";
import Link from "@/components/brand/BrandLink";
import { MethodNotes } from "@/components/brand/MethodNotes";
import { WorldInvitation } from "@/components/other-side/WorldInvitation";
import { finishJourneyReturn, readJourney, rememberJourney } from "@/lib/mobileJourney";
import { disciplines } from "@/data/portfolioProjects";
import b from "@/components/brand/Brand.module.css";
import styles from "./MobileJourney.module.css";

const examples = {
  brand: ["吾往、iPhone Duo、MVP Coffee", "Wuwang, iPhone Duo, MVP Coffee"],
  design: ["品牌视觉、线下展览、海报", "Identity, exhibitions, posters"],
  digital: ["运营平台、内容运营、AI 实验室", "Platforms, editorial, AI lab"],
  stories: ["视频、摄影、小说《吃饭以前》", "Films, photography, fiction"],
};

export function MobileJourney() {
  const router = useRouter();
  const { language } = useLanguage();
  const cn = language === "cn";
  useLayoutEffect(() => {
    const saved = readJourney();
    const returning = saved?.pending && saved.chapter === "world" &&
      (location.hash === "#world" || history.state?.leoMobileJourneyReturn);
    const frame = requestAnimationFrame(() => {
      if (returning) {
        window.scrollTo({ top: saved.y, behavior: "instant" });
        finishJourneyReturn(saved);
      } else if (history.state?.leoHomeWidth === innerWidth && Number.isFinite(history.state.leoHomeY)) {
        window.scrollTo({ top: history.state.leoHomeY, behavior: "instant" });
      } else if (["#working", "#world", "#featured"].includes(location.hash)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className={b.frame + " " + styles.journey} data-mobile-journey>
      <BrandHeader page="home" continuous />
      <main>
        <LeoHero embedded />
        <SelectedWork mobile />
        <nav className={b.wrap + " " + styles.guide} aria-labelledby="browse-title">
          <h2 id="browse-title">{cn ? "按类别浏览" : "Browse by field"}</h2>
          {(Object.keys(examples) as (keyof typeof examples)[]).map(key => (
            <Link key={key} href={"/projects?group=" + key} prefetch={false}>
              <span>{disciplines[key][language]}<small>{examples[key][cn ? 0 : 1]}</small></span>
              <Arrow angle={-45} />
            </Link>
          ))}
        </nav>
        <section className={b.wrap + " " + styles.about}>
          <div>
            <h2>{cn ? "我的工作方式" : "How I work"}</h2>
            <Link href="/profile" className={b.textLink}>
              {cn ? "个人履历" : "Profile"} <Arrow angle={-45} size={16} />
            </Link>
          </div>
          <MethodNotes page="home" />
        </section>
        <section
          id="world"
          className={`${styles.chapter} ${styles.world}`}
          data-mobile-chapter="world"
          aria-labelledby="world-welcome-title"
        >
          <img
            className={styles.worldImage}
            src="/room/leo-cosmic-galaxy.png"
            alt=""
            loading="lazy"
            width="1536"
            height="1024"
          />
          <div className={styles.worldContent}>
            <WorldInvitation
              embedded
              onEnter={() => {
                const previous = readJourney();
                rememberJourney("world", previous?.filter || "all");
                router.push("/other-side?enter=1&from=mobile-home");
              }}
            />
          </div>
        </section>
      </main>
      <BrandFooter continuous />
    </div>
  );
}
