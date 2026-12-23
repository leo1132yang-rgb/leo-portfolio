"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import s from "./FilmLink.module.css";

export function FilmLink({ slug }: { slug?: string }) {
  const cn = useLanguage().language === "cn";
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const href = slug ? "/projects/videos#film-" + slug : "/#showreel";
  const label = slug ? (cn ? "复制影片链接" : "Copy film link") : cn ? "复制短片链接" : "Copy reel link";
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href, location.href).href);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  };
  return (
    <div className={s.link}>
      <button onClick={copy} aria-live="polite" title={label}>
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden
        >
          {status === "copied" ? (
            <path d="m4 13 5 5 11-12" />
          ) : (
            <path d="M10 6l2-2a5.65 5.65 0 0 1 8 8l-3.5 3.5a5.65 5.65 0 0 1-8 0m5.5 2.5-2 2a5.65 5.65 0 0 1-8-8l3.5-3.5a5.65 5.65 0 0 1 8 0" />
          )}
        </svg>
        <span>{status === "copied" ? (cn ? "链接已复制" : "Link copied") : label}</span>
      </button>
      {status === "manual" && (
        <input
          readOnly
          aria-label={cn ? "手动复制链接" : "Copy link manually"}
          value={new URL(href, location.href).href}
          ref={(el) => {
            el?.select();
          }}
        />
      )}
    </div>
  );
}
