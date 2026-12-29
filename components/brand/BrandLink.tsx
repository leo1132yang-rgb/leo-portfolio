"use client";

import Link from "next/link";
import { isJourneyViewport } from "@/lib/mobileJourney";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";

type Pending = { path: string; commit: () => void; restore?: () => void };
let pending: Pending | undefined;

// A direct return should consume the detail entry. A shared URL or a detour
// through another case must never send someone back to an unrelated page.
let step: { from: string; to: string; length: number } | undefined;
function forgetStep() { step = undefined; }

// History entries hold the actual position. Only the explicit back action
// after a detour through sibling projects needs the saved directory as fallback.
let restoreDirectory = false;
export function isDirectoryReturn() { return restoreDirectory; }
let stopTransition: (() => void) | undefined;

// In-page links and the full-screen film player handle their own movement.
const brandPath = /^\/(?:profile|method|end|leo-os|leo-pocket|(?:projects|cases)(?:\/.*)?)?$/;

// A native view transition pauses animation frames. Restore the list or timeline
// in the commit task, before the browser captures the new page.
export function beforeRouteSnapshot(restore: () => void) {
  if (!pending || pending.path !== location.pathname) return false;
  pending.restore = restore;
  return true;
}

export function useRouteArrival() {
  const path = usePathname();
  useLayoutEffect(() => {
    const route = pending;
    if (!route || route.path !== path) return;
    // Painting (including rAF) is suspended until the new snapshot is ready.
    // Wait for sibling layout effects and their synchronous React updates.
    const timeout = window.setTimeout(route.commit, 0);
    return () => clearTimeout(timeout);
  }, [path]);
}

function visible(node: HTMLElement) {
  const rect = node.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.top < innerHeight - 32 && rect.bottom > 90;
}

function findPrint(container: ParentNode, key: string) {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-art]"))
    .filter((node) => node.dataset.art === key && !node.closest("[inert]") && visible(node))
    .sort((a, b) => b.offsetWidth - a.offsetWidth)[0];
}

export default function BrandLink({
  href,
  replace,
  scroll,
  ...props
}: Omit<ComponentPropsWithoutRef<typeof Link>, "onNavigate">) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      replace={replace}
      scroll={scroll}
      ref={anchor}
      onNavigate={(e) => {
        const routePath = typeof href === "string" ? href.split(/[?#]/)[0] : "";
        if (isJourneyViewport()) {
          if (typeof href !== "string" || !brandPath.test(routePath) || routePath === location.pathname) return;
          restoreDirectory = false;
          if (location.pathname === "/") {
            history.replaceState({ ...history.state, leoHomeY: scrollY, leoHomeWidth: innerWidth }, "");
          }
          if (anchor.current?.dataset.turn === "back") {
            e.preventDefault();
            if (!href.includes("#working") && step?.to === location.pathname && step.from === routePath && step.length + 1 === history.length) {
              router.back();
            } else {
              restoreDirectory = routePath === "/projects";
              router.replace(href, { scroll });
            }
            forgetStep();
          } else if (!replace && ["/", "/profile", "/projects"].includes(location.pathname)) {
            step = { from: location.pathname, to: routePath, length: history.length };
            window.addEventListener("popstate", forgetStep, { once: true });
          } else forgetStep();
          return;
        }
        if (
          typeof href !== "string" ||
          (href.includes("#") && anchor.current?.dataset.turn !== "back" && !href.includes("?from=directory")) ||
          href.includes("#film-") ||
          (href.includes("?") && !/\?(featured|selected|profile|method|note|from|via)=/.test(href)) ||
          !brandPath.test(routePath) ||
          routePath === location.pathname ||
          !document.startViewTransition ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        e.preventDefault();
        stopTransition?.();
        const link = anchor.current;
        const root = document.documentElement;
        // Within a series the two arrows turn in opposite directions. Index
        // and profile links open vertically, keeping the navigation in place.
        root.dataset.turn = link?.dataset.turn ?? "page";
        const returning = link?.dataset.returnArt;
        const thumbnail = link?.matches("[data-art]") ? link : link?.querySelector<HTMLElement>("[data-art]");
        // The selected row and the large print refer to the same photograph.
        const preview = link?.closest("[data-selection]")?.querySelector<HTMLElement>("[data-print]");
        const source = returning
          ? findPrint(document, returning)
          : preview && preview.dataset.art === thumbnail?.dataset.art && visible(preview)
            ? preview
            : thumbnail;
        const key = source && visible(source) ? source.dataset.art : undefined;
        if (source && key) source.style.viewTransitionName = "leo-art";
        let destination: HTMLElement | undefined;
        let timeout: number;
        let cancelled = false;
        const transition = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              if (cancelled) return resolve();
              const commit = () => {
                if (pending?.commit !== commit) {
                  resolve();
                  return;
                }
                const restore = pending.restore;
                pending = undefined;
                clearTimeout(timeout);
                const main = location.pathname === routePath ? document.querySelector("main") : null;
                if (cancelled || !main) {
                  transition.skipTransition();
                  return resolve();
                }
                if (restore) restore();
                else if (location.hash) {
                  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
                }
                // Avoid a second entrance animation underneath the route transition.
                main.getAnimations({ subtree: true }).forEach((animation) => {
                  const effect = animation.effect;
                  if (!(effect instanceof KeyframeEffect) || effect.target?.closest("#world")) return;
                  if (
                    typeof CSSAnimation !== "undefined" &&
                    animation instanceof CSSAnimation &&
                    animation.timeline === document.timeline &&
                    animation.effect?.getTiming().iterations === 1
                  )
                    animation.finish();
                });
                if (key && !source?.isConnected) {
                  destination = findPrint(main, key);
                  if (destination) {
                    destination.style.viewTransitionName = "leo-art";
                    root.dataset.turn = "art";
                  }
                }
                resolve();
              };
              pending = { path: routePath, commit };
              // Never hold a screenshot while waiting for a slow network response.
              timeout = window.setTimeout(commit, 220);
              router[replace ? "replace" : "push"](href, { scroll });
            }),
        );
        const cleanup = () => {
          if (stopTransition !== stop) return;
          stopTransition = undefined;
          delete root.dataset.turn;
          source?.style.removeProperty("view-transition-name");
          destination?.style.removeProperty("view-transition-name");
        };
        const stop = () => {
          cancelled = true;
          pending?.commit();
          transition.skipTransition();
          cleanup();
        };
        stopTransition = stop;
        // Skipping an interrupted transition rejects ready even when navigation succeeds.
        transition.ready.catch(() => {});
        transition.finished.then(cleanup, cleanup);
      }}
    />
  );
}
