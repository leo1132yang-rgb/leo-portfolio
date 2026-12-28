// Rotating a phone must not unmount the continuous home or change return destinations.
export const journeyMedia = "(max-width: 767px), (pointer: coarse) and (max-width: 1023px) and (max-height: 500px)";
export const isJourneyViewport = () => window.matchMedia(journeyMedia).matches;

export const mobileJourneyKey = "leo-mobile-journey-v1";
export const chapterPaths: Record<string, string> = {
  "/": "/#home",
  "/profile": "/#profile",
  "/projects": "/#projects",
  "/other-side": "/#world",
};
export type JourneyState = {
  chapter: "projects" | "world" | "profile";
  list?: boolean;
  expanded?: string[];
  oldest?: boolean;
  y: number;
  width?: number;
  filter: string;
  pending: boolean;
  href?: string;
  linkTop?: number;
  cinema?: string;
  directories?: string[];
};
export function readJourney(): JourneyState | null {
  try {
    return JSON.parse(sessionStorage.getItem(mobileJourneyKey) || "null");
  } catch {
    return null;
  }
}
// Ignore temporary transforms from a card or timeline entry animating into view.
export function layoutTop(link: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = link; node; node = node.offsetParent as HTMLElement | null)
    top += node.offsetTop;
  return top;
}

export function rememberJourney(
  chapter: JourneyState["chapter"],
  filter = "all",
  href?: string,
  cinema?: string,
  directories?: string[],
) {
  const expanded = Array.from(
    document.querySelectorAll("#profile details[open]"),
    (entry) => entry.closest("[id]")?.id,
  );
  const list = !!document.querySelector("[data-filter] [data-layout=list]");
  const link = href && !cinema
    ? Array.from(document.querySelectorAll<HTMLAnchorElement>("main a[href]")).find(
        (item) => item.getAttribute("href") === href && item.getClientRects().length,
      )
    : undefined;
  const oldest = document.querySelector("[data-timeline-entry]")?.id === "coordinate-01";
  try {
    sessionStorage.setItem(
      mobileJourneyKey,
      JSON.stringify({
        chapter,
        filter,
        href,
        linkTop: link ? layoutTop(link) - window.scrollY : undefined,
        cinema,
        directories,
        list,
        expanded,
        oldest,
        y: window.scrollY,
        width: innerWidth,
        pending: true,
      }),
    );
  } catch {}
  // Keep the current entry identifiable when browser Back returns to an older
  // chapter hash. Scrolling itself never changes the URL or adds history.
  history.replaceState({ ...history.state, leoMobileJourneyReturn: true }, "");
}
export function finishJourneyReturn(saved?: JourneyState) {
  if (saved) {
    try {
      sessionStorage.setItem(mobileJourneyKey, JSON.stringify({ ...saved, pending: false }));
    } catch {}
  }
  if (history.state?.leoMobileJourneyReturn) {
    const { leoMobileJourneyReturn, ...state } = history.state;
    history.replaceState(state, "");
  }
}
export function rememberProjectFilter(filter: string) {
  const previous = readJourney() || { chapter: "projects", y: 0, pending: false };
  try {
    sessionStorage.setItem(mobileJourneyKey, JSON.stringify({ ...previous, filter }));
  } catch {}
}
export function projectReturnHref(fallback: string) {
  return typeof window !== "undefined" &&
    isJourneyViewport() &&
    fallback === "/projects"
    ? "/#projects"
    : fallback;
}
