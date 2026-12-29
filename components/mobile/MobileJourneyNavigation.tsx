"use client";
import { useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isJourneyViewport } from "@/lib/mobileJourney";

// Keep bookmarks to the former continuous phone page working. Normal links
// use real routes, so browser Back and the site's back link share a destination.
export function MobileJourneyNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  useLayoutEffect(() => {
    if (pathname !== "/") return;
    const resolve = () => {
      if (!isJourneyViewport()) return;
      const hash = location.hash;
      if (hash === "#profile") router.replace("/profile");
      if (hash === "#journal") router.replace("/projects#journal");
      if (hash === "#projects") {
        const selected = new URLSearchParams(location.search).get("selected");
        if (selected) {
          history.replaceState(history.state, "", location.search + "#featured");
          document.getElementById("featured")?.scrollIntoView({ behavior: "instant" });
        } else router.replace("/projects");
      }
    };
    resolve();
    window.addEventListener("hashchange", resolve);
    return () => window.removeEventListener("hashchange", resolve);
  }, [pathname, router]);
  return null;
}
