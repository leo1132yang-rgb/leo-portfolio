"use client";

import Link from "@/components/brand/BrandLink";
import { LeoHero } from "../LeoHero";
import { useLanguage } from "../LanguageProvider";
import { Arrow, BrandFooter, BrandHeader } from "../brand/Brand";
import { SelectedWork } from "../ProjectsIndex";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { MobileJourney } from "./MobileJourney";
import b from "../brand/Brand.module.css";
import s from "../brand/Home.module.css";

export function ResponsiveHome() {
  const mobile = useMobileViewport();
  const cn = useLanguage().language === "cn";
  if (mobile) return <MobileJourney />;
  return (
    <div className={b.frame}>
      <BrandHeader page="home" />
      <main className={s.homepage}>
        <LeoHero />
        <section className={b.wrap + " " + s.selected} id="projects" aria-labelledby="selected-title">
          <p className={b.eyebrow}>{cn ? "Selected work" : "Portfolio"}</p>
          <div className={s.sectionTitle}>
            <h2 id="selected-title">{cn ? "作品精选" : "Selected work"}</h2>
            <Link className={b.textLink} href="/projects">
              {cn ? "全部项目" : "All projects"} <Arrow angle={-45} />
            </Link>
          </div>
          <SelectedWork />
        </section>
        <section className={b.wrap + " " + s.about} aria-labelledby="about-title">
          <div>
            <p className={b.eyebrow}>{cn ? "About Leo" : "Leo Li"}</p>
            <h2 id="about-title">{cn ? "关于我" : "About me"}</h2>
          </div>
          <div className={s.letter}>
            <p>
              {cn
                ? "我在鹰潭学摄影，在武汉读摄影本科，后来到香港读创意写作。现在，我在 CHAMP MVP 负责网络运营。"
                : "I started learning photography in Yingtan, studied it in Wuhan and moved to Hong Kong for creative writing. Today I lead network operations at CHAMP MVP."}
            </p>
            <p>
              {cn
                ? "给博物馆写剧本时，我会想，第一次来的观众会在哪个展柜前停下？搭建学习平台时，我也会想，刚入职的同事能自己找到第一堂课吗？"
                : "Writing a museum script, I imagine which display might make a first-time visitor pause. Building a learning platform, I wonder how a new colleague will find their first class."}
            </p>
            <div className={s.actions}>
              <Link className={b.textLink} href="/profile">
                {cn ? "个人履历" : "Profile"} <Arrow angle={-45} />
              </Link>
              <Link className={b.textLink} href="/other-side" prefetch={false}>
                {cn ? "我的世界" : "Leo’s World"} <Arrow angle={-45} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <BrandFooter />
    </div>
  );
}
