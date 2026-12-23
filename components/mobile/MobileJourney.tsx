"use client";
import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { LeoHero } from "@/components/LeoHero";
import { EvolvingProfile } from "@/components/profile/EvolvingProfile";
import { ProjectsIndex, SelectedWork } from "@/components/ProjectsIndex";
import { BrandFooter, BrandHeader } from "@/components/brand/Brand";
import b from "@/components/brand/Brand.module.css";
import { WorldInvitation } from "@/components/other-side/WorldInvitation";
import { readJourney, rememberJourney, mobileJourneyKey } from "@/lib/mobileJourney";
import styles from "./MobileJourney.module.css";

export function MobileJourney() {
  const router = useRouter();
  useLayoutEffect(() => {
    const saved = readJourney();
    const hash = location.hash.slice(1);
    const restore =
      saved?.pending && (!hash || hash === saved.chapter || history.state?.leoMobileJourneyReturn);
    let nextFrame = 0;
    const frame = requestAnimationFrame(() => {
      nextFrame = requestAnimationFrame(() => {
        if (restore) {
          if (Array.isArray(saved.expanded)) {
            document.querySelectorAll<HTMLDetailsElement>("#profile details").forEach((entry) => {
              entry.open = saved.expanded!.includes(entry.closest("[id]")?.id || "");
            });
          }
          window.scrollTo({ top: saved.y, behavior: "instant" });
          try {
            sessionStorage.setItem(mobileJourneyKey, JSON.stringify({ ...saved, pending: false }));
          } catch {}
        } else if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
        if (history.state?.leoMobileJourneyReturn) {
          const { leoMobileJourneyReturn, ...state } = history.state;
          history.replaceState(state, "");
        }
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(nextFrame);
    };
  }, []);
  return (
    <div
      className={b.frame + " " + styles.journey}
      data-mobile-journey
      onClickCapture={(event) => {
        if (event.button || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
        const link = (event.target as Element).closest("a");
        const href = link?.getAttribute("href");
        if (href?.startsWith("/projects/") && link?.closest("#profile")) {
          rememberJourney("profile", readJourney()?.filter || "all", href);
        }
        if (!href?.startsWith("#")) return;
        const chapter = document.getElementById(href.slice(1));
        if (!chapter) return;
        event.preventDefault();
        history.replaceState(history.state, "", "/" + href);
        chapter.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }}
    >
      <BrandHeader page="home" continuous />
      <main>
        <LeoHero embedded />
        <SelectedWork mobile />
        <section
          id="profile"
          className={styles.chapter}
          data-mobile-chapter="profile"
          aria-labelledby="profile-title"
        >
          <EvolvingProfile embedded />
        </section>
        <section
          id="projects"
          className={styles.chapter}
          data-mobile-chapter="projects"
          aria-label="Projects"
        >
          <ProjectsIndex embedded />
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
