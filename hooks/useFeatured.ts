"use client";
import { useMobileViewport } from "./useMobileViewport";
import { useLayoutEffect, useState } from "react";

// Keep the entry point on this navigation only. Opening the same work from
// the catalogue, search, or a shared film URL must keep its normal parent.
export function featuredHref(href: string, slug: string) {
  const [path, fragment] = href.split("#");
  return path + "?featured=" + encodeURIComponent(slug) + (fragment ? "#" + fragment : "");
}

// Pass the entry through nested collections and readers, without carrying
// unrelated search terms or a playback fragment into the next page.
export function useWorkEntry() {
  const mobile = useMobileViewport();
  const [query, setQuery] = useState("");
  useLayoutEffect(() => {
    const read = () => setQuery(location.search);
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const params = new URLSearchParams(query);
  const slug = params.get("featured");
  const id = params.get("profile") || "";
  if (slug)
    return {
      home: "/?selected=" + encodeURIComponent(slug) + (mobile ? "#featured" : "#projects"),
      profile: "",
      suffix: "?featured=" + encodeURIComponent(slug),
    };
  if (/^0[1-7]$/.test(id))
    return {
      home: "",
      profile: mobile ? "/#profile" : "/profile#coordinate-" + id,
      suffix: "?profile=" + id,
    };
  return { home: "", profile: "", suffix: "" };
}
export function useBookOrigin() {
  return useWorkEntry().suffix;
}
