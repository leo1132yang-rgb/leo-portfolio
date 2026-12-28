"use client";
import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { LeoHero } from "@/components/LeoHero";
import { EvolvingProfile } from "@/components/profile/EvolvingProfile";
import { ProjectsIndex, SelectedWork } from "@/components/ProjectsIndex";
import { beforeRouteSnapshot } from "../brand/BrandLink";
import { BrandFooter, BrandHeader } from "@/components/brand/Brand";
import b from "@/components/brand/Brand.module.css";
import { WorldInvitation } from "@/components/other-side/WorldInvitation";
import { finishJourneyReturn, layoutTop, readJourney, rememberJourney } from "@/lib/mobileJourney";
import styles from "./MobileJourney.module.css";

// Cache landmarks when the page reflows, not on each scroll. A phone rotation can
// change the height of the whole CV above a project while keeping scrollY unchanged.
function useJourneyRotation() {
  useLayoutEffect(() => {
    const journey = document.querySelector<HTMLElement>("[data-mobile-journey]")!;
    const main = journey.querySelector("main")!;
    const header = journey.querySelector<HTMLElement>("header.site-nav")!;
    const projects = main.querySelector<HTMLElement>("#projects")!;
    const measure = () => Array.from(main.querySelectorAll<HTMLElement>(
      "#home, #featured, #profile, [data-profile-copy] p, [data-timeline-entry], #current-focus, #working, #projects, [data-discipline], .projects-gallery__card, [id^=contents-] a",
    )).filter(node => !node.closest("[inert]") && node.offsetHeight)
      .map(node => ({ node, top: layoutTop(node) }));
    let width = innerWidth;
    let top = scrollY;
    let inset = header.offsetHeight;
    let marks = measure();
    let end = layoutTop(projects) + projects.offsetHeight;
    const scroll = () => {
      if (innerWidth === width) top = scrollY;
    };
    const observer = new ResizeObserver(() => {
      const edge = header.offsetHeight;
      if (width !== innerWidth && top > 0 && top + inset < end) {
        const anchor = marks.findLast(item => item.top <= top + inset + 22);
        if (anchor?.node.isConnected) {
          const offset = Math.min(top + inset - anchor.top, anchor.node.offsetHeight * .7);
          window.scrollTo({ top: layoutTop(anchor.node) + offset - edge, behavior: "instant" });
        }
      }
      width = innerWidth;
      inset = edge;
      top = scrollY;
      marks = measure();
      end = layoutTop(projects) + projects.offsetHeight;
    });
    observer.observe(main);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
}

export function MobileJourney() {
  const router = useRouter();
  useJourneyRotation();
  useLayoutEffect(() => {
    const saved = readJourney();
    const hash = location.hash.slice(1);
    const restore =
      saved?.pending && (!hash || hash === saved.chapter || history.state?.leoMobileJourneyReturn);
    const position = () => {
      if (restore) {
        if (Array.isArray(saved.expanded)) {
          document.querySelectorAll<HTMLDetailsElement>("#profile details").forEach((entry) => {
            entry.open = saved.expanded!.includes(entry.closest("[id]")?.id || "");
          });
        }
        // The featured caption and notes above this chapter can have a different height on return.
        const source = Array.from(document.querySelectorAll<HTMLAnchorElement>("#" + saved.chapter + " a")).find(
          (item) => item.getAttribute("href") === saved.href && item.getClientRects().length,
        );
        const turned = saved.width != null && saved.width !== innerWidth;
        const y = source && saved.linkTop != null
          ? layoutTop(source) - (turned ? Math.max(110, Math.min(saved.linkTop, innerHeight / 2)) : saved.linkTop)
          : saved.y;
        window.scrollTo({ top: y, behavior: "instant" });
      } else if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
    };
    // Keep the return record through hydration. The mobile tree can mount again
    // after the initial snapshot, and needs the same expanded row and offset.
    const captured = beforeRouteSnapshot(position);
    let nextFrame = 0;
    const frame = requestAnimationFrame(() => {
      nextFrame = requestAnimationFrame(() => {
        if (!captured) position();
        finishJourneyReturn(restore ? saved : undefined);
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
        if (href?.startsWith("/projects/") && link?.closest("#profile") && !href.includes("?method=")) {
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
