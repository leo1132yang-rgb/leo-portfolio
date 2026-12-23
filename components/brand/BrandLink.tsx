"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";

type Pending = { path: string; commit: () => void };
let pending: Pending | undefined;
let activeTransition: ViewTransition | undefined;

// Only pages that render the portfolio header participate. Hash links and the
// mobile journey keep their native scroll and history handling.
const brandPath = /^\/(?:profile|method|end|leo-os|leo-pocket|(?:projects|cases)(?:\/.*)?)?$/;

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
        if (
          typeof href !== "string" ||
          (href.includes("#") &&
            (!anchor.current?.dataset.returnArt || !/^\/projects\/[\w-]+#[\w-]+$/.test(href))) ||
          (href.includes("?") && !href.includes("?featured=") && !href.includes("?profile=")) ||
          !brandPath.test(routePath) ||
          routePath === location.pathname ||
          !document.startViewTransition ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        e.preventDefault();
        if (pending) pending.commit();
        activeTransition?.skipTransition();
        const link = anchor.current;
        const root = document.documentElement;
        // Within a series the two arrows turn in opposite directions. Index
        // and profile links open vertically, keeping the navigation in place.
        root.dataset.turn = link?.dataset.turn ?? "page";
        const returning = link?.dataset.returnArt;
        const source = returning
          ? Array.from(document.querySelectorAll<HTMLElement>("main [data-art]")).find(
              (node) => node.dataset.art === returning && visible(node),
            )
          : link?.matches("[data-art]")
            ? link
            : link?.querySelector<HTMLElement>("[data-art]");
        const key = source && visible(source) ? source.dataset.art : undefined;
        if (source && key) source.style.viewTransitionName = "leo-art";
        let destination: HTMLElement | undefined;
        let timeout: number;
        const transition = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              const commit = () => {
                if (pending?.commit !== commit) {
                  resolve();
                  return;
                }
                pending = undefined;
                clearTimeout(timeout);
                const main = location.pathname === routePath ? document.querySelector("main") : null;
                if (main && returning && location.hash) {
                  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
                }
                // Avoid a second entrance animation underneath the route transition.
                main?.getAnimations({ subtree: true }).forEach((animation) => {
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
                if (key && main && !source?.isConnected) {
                  destination = Array.from(main.querySelectorAll<HTMLElement>("[data-art]")).find(
                    (node) => node.dataset.art === key && visible(node),
                  );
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
        activeTransition = transition;
        const cleanup = () => {
          if (activeTransition === transition) {
            delete root.dataset.turn;
            activeTransition = undefined;
          }
          source?.style.removeProperty("view-transition-name");
          destination?.style.removeProperty("view-transition-name");
        };
        transition.finished.then(cleanup, cleanup);
      }}
    />
  );
}
