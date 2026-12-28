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
  const note = params.get("method")?.match(/^(home|profile|notes)-(observe|story|plan|operate)$/);
  const directory = params.get("from") === "directory";
  const home = slug ? "/?selected=" + encodeURIComponent(slug) + (mobile ? "#featured" : "#projects") : "";
  const profile = /^0[1-7]$/.test(id) ? (mobile ? "/#profile" : "/profile#coordinate-" + id) : "";
  let method = "";
  if (note) {
    const path = mobile || note[1] === "home" ? "/" : "/profile";
    method = note[1] === "notes" ? "/method#method-" + note[2] : path + "?note=" + note[2] + "#working";
  }
  let suffix = "";
  if (slug) suffix = "?featured=" + encodeURIComponent(slug);
  else if (note) suffix = "?method=" + note[0];
  else if (profile) suffix = "?profile=" + id;
  else if (directory) suffix = "?from=directory";
  return { home, profile, method, via: params.get("via"), slug, directory, suffix, catalogueHref: mobile ? "/#projects" : "/projects" };
}
export function useBookOrigin() {
  return useWorkEntry().suffix;
}
