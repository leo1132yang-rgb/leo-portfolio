"use client";

import Link from "@/components/brand/BrandLink";
import type { ReactNode } from "react";
import { aboutHref, aboutSections, type AboutSlug } from "@/data/aboutSections";
import { Arrow, BrandFooter, BrandHeader } from "./brand/Brand";
import { useLanguage } from "./LanguageProvider";
import b from "./brand/Brand.module.css";
import a from "./brand/Work.module.css";
import s from "./brand/Chapters.module.css";

export function AboutChapter({ slug, children }: { slug: AboutSlug; children: ReactNode }) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const next = aboutSections[(aboutSections.findIndex((item) => item.slug === slug) + 1) % aboutSections.length];
  return (
    <div className={b.frame}>
      <BrandHeader page="profile" />
      <main className={b.wrap + " " + a.work}>
        <nav aria-label={cn ? "关于李阳" : "About Leo"} className={s.nav}>
          {aboutSections.map((item) => (
            <Link
              key={item.slug}
              href={aboutHref(item.slug)}
              aria-current={item.slug === slug ? "page" : undefined}
            >
              {item.slug === "profile" && <Arrow angle={180} size={16} />}
              {item.slug === "end" ? (cn ? "后记" : "Epilogue") : item[language]}
            </Link>
          ))}
        </nav>
        {children}
        <Link className={b.textLink + " " + s.next} href={aboutHref(next.slug)}>
          {next[language]}
          <Arrow />
        </Link>
      </main>
      <BrandFooter />
    </div>
  );
}
