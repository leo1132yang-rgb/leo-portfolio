"use client";

import Link, { beforeRouteSnapshot } from "@/components/brand/BrandLink";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Arrow, BrandHeader, BrandFooter } from "../brand/Brand";
import { getProfileArchive } from "@/data/profileArchiveCopy";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { readJourney } from "@/lib/mobileJourney";
import { MethodNotes } from "../brand/MethodNotes";
import { ParticlePortrait } from "./ParticlePortrait";
import { TimelineAtmosphere, type PortraitRelease } from "./TimelineAtmosphere";
import b from "../brand/Brand.module.css";
import s from "./Resume.module.css";

const related: Record<string, [string, string, string]> = {
  "2015": ["photography", "摄影作品", "Photography"],
  "2018": ["photography", "摄影作品", "Photography"],
  "2022": ["articles", "文学写作", "Writing"],
  "2023": ["brand-strategy", "吾往国风首饰", "Wuwang Jewellery"],
  "2024": ["videos", "个人影像", "Film"],
  "2024-brand": ["brand-events", "品牌活动", "Brand events"],
  "2025": ["platform", "网络运营平台", "Operations platform"],
};
const artwork = [
  "photography-studio",
  "photography-degree",
  "creative-writing",
  "brand-operations",
  "personal-learning",
  "brand-assistant",
  "network-operations",
];

function openRecord(number: string) {
  const record = document.getElementById("coordinate-" + number);
  const details = record?.querySelector("details");
  if (!record || !details) return;
  details.open = true;
  record.scrollIntoView({ behavior: "instant" });
}

export function EvolvingProfile({ embedded = false }: { embedded?: boolean } = {}) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const { copy, timeline, focus, capabilities } = getProfileArchive(language);
  const frames = timeline.map((entry, i) => ({
    ...entry,
    scene: "/profile/stage-" + entry.number + "-" + artwork[i] + ".webp",
  }));
  const phone = useMobileViewport();
  const current = frames.at(-1)!;
  const Title = embedded ? "h2" : "h1";
  const returning = useRef(false);
  const [oldestFirst, setOrder] = useState(() => embedded && readJourney()?.oldest === true);

  useLayoutEffect(() => {
    if (embedded) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem("leo-profile-return") || "null");
      if (!saved || (location.hash !== "#" + saved.id && history.state?.leoRecord !== saved.id)) return;
      setOrder(saved.oldest);
      returning.current = true;
      const restore = () => {
        document.querySelectorAll<HTMLDetailsElement>("#timeline details, #current-focus").forEach((d) => {
          d.open = saved.open.includes(d.closest("[id]")?.id);
        });
        const entry = document.getElementById(saved.id);
        if (entry)
          window.scrollBy({ top: entry.getBoundingClientRect().top - saved.offset, behavior: "instant" });
        sessionStorage.removeItem("leo-profile-return");
      };
      if (beforeRouteSnapshot(restore)) return;
      const frame = requestAnimationFrame(restore);
      return () => cancelAnimationFrame(frame);
    } catch {
      /* Direct links still open the relevant record. */
    }
  }, [embedded]);

  function rememberRecord(id: string) {
    if (embedded) return;
    try {
      const open = Array.from(
        document.querySelectorAll("#timeline details[open], #current-focus[open]"),
        (d) => d.closest("[id]")?.id,
      );
      const offset = document.getElementById(id)?.getBoundingClientRect().top;
      sessionStorage.setItem("leo-profile-return", JSON.stringify({ id, oldest: oldestFirst, open, offset }));
      history.replaceState({ ...history.state, leoRecord: id }, "");
    } catch {}
  }

  useEffect(() => {
    function followHash() {
      const id = location.hash.slice(1);
      if (!/^coordinate-0[1-7]$/.test(id)) return;
      const number = id.slice(-2);
      openRecord(number);
    }
    if (!returning.current) followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, []);

  const release = useRef<PortraitRelease | null>(null);
  const content = (
    <div className={b.wrap + " " + s.resume} data-embedded={embedded}>
      <div className={s.layout}>
        <aside className={s.portrait}>
          <ParticlePortrait embedded={embedded} release={release} />
          <div className={s.bio} data-profile-bio>
            <p className={b.eyebrow}>{cn ? "Leo Li" : "李阳"}</p>
            <h2>{cn ? "李阳" : "Leo Li"}</h2>
            <p>{current.title}</p>
            <p>CHAMP MVP · {copy.city}</p>
            <a className={s.download} download href={"/portfolio/leo-li-" + language + ".pdf"}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden
              >
                <path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" />
              </svg>
              {cn ? "下载简历" : "Download CV"} <span>PDF</span>
            </a>
          </div>
        </aside>
        <div className={s.right}>
          <div className={s.lead + " " + b.reveal} data-profile-copy>
            <p className={b.eyebrow}>Profile　/　2015 — {cn ? "至今" : "Present"}</p>
            <Title id="profile-title" className={b.pageTitle}>
              {cn ? "个人履历" : "My profile"}
            </Title>
            <div className={s.statement}>
              {cn ? (
                <>
                  <p>
                    在鹰潭学摄影时，我发现站的位置一变，画面里的主角就换了人。后来去香港读创意写作，才意识到文字也有机位。同一场告别，故事可以跟着一个人上车，也可以陪另一个人留在站台。
                  </p>
                  <p>
                    做品牌策划时，我会在脑海里陪一位第一次到场的来宾走完全程。如今负责网络运营，新同事的提问常常提醒我，有些被我当成常识的事，其实是我自己摸索了很久才弄明白的。
                  </p>
                  <p>
                    以前拍照，我最在意谁留在画面里。现在做一个项目，我也会问，第一次走进来的人，能不能找到自己的位置？
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Studying photography in Yingtan, I learnt that where I stood could change who the picture
                    was about. In Hong Kong, studying creative writing, I found that words have a camera angle
                    too. In a story about a goodbye, you can board the train with one person or stay on the
                    platform with the other.
                  </p>
                  <p>
                    When I plan a brand event, I imagine walking through it alongside a first-time guest. Now
                    I lead network operations, and questions from new colleagues often remind me how long it
                    took me to figure out things I’ve come to take for granted.
                  </p>
                  <p>
                    Behind the camera, I used to ask who belonged in the frame. Now I also ask whether someone
                    walking in for the first time can find their place.
                  </p>
                </>
              )}
            </div>
            <nav className={s.shortcuts} aria-label={cn ? "履历章节" : "Profile sections"}>
              <a href="#timeline">
                {cn ? "工作与教育" : "Experience"} <Arrow angle={90} size={15} />
              </a>
              <a
                href="#current-focus"
                onClick={() => {
                  const node = document.querySelector<HTMLDetailsElement>("#current-focus");
                  if (node) node.open = true;
                }}
              >
                {cn ? "当前重点与能力" : "Focus & skills"} <Arrow angle={90} size={15} />
              </a>
            </nav>
          </div>
          <section id="timeline" aria-labelledby="timeline-title">
            <div className={s.bar}>
              <h2 id="timeline-title">{cn ? "工作与教育" : "Experience & education"}</h2>
              <button
                onClick={() => setOrder(!oldestFirst)}
                aria-label={cn ? "切换时间顺序" : "Reverse chronological order"}
              >
                {oldestFirst ? (cn ? "最早在前" : "Oldest first") : cn ? "最近在前" : "Latest first"}
                <svg
                  width="16"
                  viewBox="0 0 20 20"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  aria-hidden
                >
                  <path d="m2 6 4-4 4 4M6 2v15m4-3 4 4 4-4M14 18V3" />
                </svg>
              </button>
            </div>
            <ol role="list">
              {(oldestFirst ? frames : [...frames].reverse()).map((entry) => {
                const [slug, zh, en] = related[entry.id];
                return (
                  <li data-timeline-entry key={entry.id} id={"coordinate-" + entry.number}>
                    <details
                      className={s.record + " " + b.approach}
                      open={!embedded && !phone && entry === current ? true : undefined}
                    >
                      <summary>
                        <img loading="lazy" alt="" className={s.scene} src={entry.scene} />
                        <div className={s.meta}>
                          {entry === current && <i />}
                          {entry.date}
                          <span>{entry.location}</span>
                        </div>
                        <h3>{entry.title}</h3>
                        <p>{entry.institution}</p>
                        <i className={s.plus} aria-hidden />
                      </summary>
                      <div className={s.details}>
                        <p>{entry.summary}</p>
                        <Link
                          prefetch={false}
                          href={"/projects/" + slug + "?profile=" + entry.number}
                          onClick={(e) => {
                            if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey)
                              rememberRecord("coordinate-" + entry.number);
                          }}
                        >
                          {cn ? "相关作品 · " + zh : "Related work · " + en}
                          <Arrow size={16} angle={-45} />
                        </Link>
                        {entry.items.length > 0 && (
                          <ul className={entry === current ? s.responsibilities : undefined}>
                            {entry.items.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        )}
                        <p className={s.terms}>{entry.keywords.join("　/　")}</p>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </section>
          <details id="current-focus" className={s.skills}>
            <summary>
              {cn ? "当前重点与能力" : "Focus & skills"}
              <i className={s.plus} aria-hidden />
            </summary>
            <p>{focus.map((f) => f.label).join(" · ")}</p>
            {capabilities.map((cluster) => (
              <div key={cluster.id}>
                <strong>{cluster.name}</strong>
                <span>{cluster.skills.join(" / ")}</span>
              </div>
            ))}
          </details>
          <section className={s.fieldNotes}>
            <h2>{cn ? "我的工作方式" : "How I work"}</h2>
            <MethodNotes page="profile" />
          </section>
          <div className={s.more}>
            <Link className={b.pill} href={embedded ? "#projects" : "/projects"}>
              {cn ? "查看项目作品" : "Explore work"} <Arrow angle={embedded ? 90 : 0} />
            </Link>
            <Link className={b.textLink} href="/method">
              {cn ? "展开全部手记" : "Read all notes"} <Arrow angle={-45} size={17} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
  const Chapter = embedded ? "div" : "main";
  const page = (
    <div className={s.profile} data-language={language} data-profile-page>
      <div className={s.sky} aria-hidden="true">
        <TimelineAtmosphere release={release} embedded={embedded} />
      </div>
      <Chapter>{content}</Chapter>
      {!embedded && <BrandFooter />}
    </div>
  );
  return embedded ? (
    page
  ) : (
    <div className={b.frame}>
      <BrandHeader page="profile" />
      {page}
    </div>
  );
}
