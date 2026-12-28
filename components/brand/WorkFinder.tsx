"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { WorkEntry } from "@/data/workIndex";
import { useLanguage } from "../LanguageProvider";
import Link from "./BrandLink";
import s from "./WorkFinder.module.css";

type Scope = WorkEntry["group"] | "all";
const labels = {
  all: ["全部", "All"],
  projects: ["项目", "Projects"],
  studio: ["专题", "Studies"],
  events: ["活动", "Events"],
  films: ["影片", "Film"],
  print: ["图文", "Print"],
};
const scopes = Object.keys(labels) as Scope[];

function Lens() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="21"
      height="21"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      fill="none"
    >
      <circle cx="10.4" cy="10.4" r="7.4" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

export function WorkFinder({
  scope = "all",
  children,
  current,
  directory = false,
}: {
  directory?: boolean;
  scope?: Scope;
  children?: ReactNode;
  current?: string;
}) {
  const cn = useLanguage().language === "cn";
  const [open, setOpen] = useState(false);
  const global = scope === "all";
  const label = global
    ? cn
      ? "搜索作品"
      : "Search work"
    : scope === "studio"
      ? cn
        ? "专题目录"
        : "Study index"
      : scope === "events"
        ? cn
          ? "活动目录"
          : "Event index"
        : cn
          ? "项目目录"
          : "Project index";
  useEffect(() => {
    if (!global) return;
    function shortcut(e: KeyboardEvent) {
      if (
        !(e.metaKey || e.ctrlKey) ||
        e.key.toLowerCase() !== "k" ||
        e.altKey ||
        e.shiftKey ||
        e.isComposing ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || e.target.matches("input,textarea,select,video"))
      )
        return;
      e.preventDefault();
      setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [global]);
  return (
    <>
      <button
        type="button"
        className={global ? s.trigger : s.directory}
        onClick={() => setOpen(true)}
        aria-label={label}
        aria-haspopup="dialog"
        aria-keyshortcuts={global ? "Meta+k Control+k" : undefined}
        title={global ? label + " (⌘ K / Ctrl K)" : label}
      >
        {children ?? <Lens />}
        {!global && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden
          >
            <path d="M1.5 4L6 8.5 10.5 4" />
          </svg>
        )}
      </button>
      {open && <FinderDialog directory={directory} scope={scope} current={current} dismiss={() => setOpen(false)} />}
    </>
  );
}

function FinderDialog({ scope, current, dismiss, directory }: { directory: boolean; scope: Scope; current?: string; dismiss: () => void }) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const [category, setCategory] = useState(scope);
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<typeof import("@/data/workIndex")>();
  const [failed, fail] = useState(false);
  const [selected, select] = useState(current);
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const pointer = useRef(false);
  const seriesPath = scope === "studio" && current ? current.slice(0, current.lastIndexOf("/") + 1) : null;
  const destination = (item: WorkEntry) => directory && item.group === scope && !/[?#]/.test(item.href)
    ? item.href + "?from=directory" : item.href;
  const matches = catalog?.findWork(query, category) ?? [];
  const projectGroup =
    scope === "projects"
      ? catalog?.findWork("", "projects").find((item) => item.href === current)?.label
      : undefined;
  const items =
    category === "projects" && projectGroup
      ? matches.filter((item) => item.label.cn === projectGroup.cn)
      : category === "studio" && seriesPath
        ? matches.filter((item) => item.href.startsWith(seriesPath))
        : matches;
  const index = Math.max(
    0,
    items.findIndex((item) => item.href === selected),
  );
  const entry = items[index];
  const label = cn ? "搜索作品" : "Search work";
  useLayoutEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    const viewport = window.visualViewport;
    const fit = () => {
      if (viewport) modal.style.setProperty("--visible-height", viewport.height + "px");
    };
    fit();
    viewport?.addEventListener("resize", fit);
    if (scope === "all" && matchMedia("(pointer:fine)").matches) input.current?.focus();
    else modal.querySelector<HTMLElement>("[tabindex]")?.focus({ preventScroll: true });
    return () => {
      viewport?.removeEventListener("resize", fit);
      modal.close();
    };
  }, [scope]);
  useEffect(() => {
    import("@/data/workIndex").then(setCatalog, () => fail(true));
  }, []);
  useLayoutEffect(() => {
    const list = results.current;
    if (!list) return;
    if (pointer.current) {
      pointer.current = false;
      return;
    }
    if (!selected) list.scrollTop = 0;
    else
      list.querySelector('[data-selected="true"]')?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [selected, category, query, catalog]);

  function reset(group: Scope) {
    setCategory(group);
    setQuery("");
    select(undefined);
    input.current?.focus({ preventScroll: true });
  }
  function follow(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
    const { pathname, hash } = e.currentTarget;
    ref.current?.close();
    // Native fragment navigation also notifies an already-mounted film player.
    if (pathname === location.pathname && hash) {
      e.preventDefault();
      if (location.hash !== hash) location.hash = hash;
      else document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label={label}
      onClose={(e) => {
        if (!e.currentTarget.open) dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey || !entry) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const i = (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
          select(items[i].href);
          if (e.target !== input.current)
            results.current?.querySelectorAll("a")[i]?.focus({ preventScroll: true });
        }
        if (e.target === input.current && e.key === "Enter") {
          e.preventDefault();
          results.current?.querySelector<HTMLAnchorElement>('[data-selected="true"]')?.click();
        }
      }}
    >
      <div className={s.sheet} role="group" tabIndex={-1}>
        <div className={s.search}>
          <Lens />
          <input
            type="text"
            maxLength={100}
            inputMode="search"
            enterKeyHint="go"
            autoComplete="off"
            spellCheck={false}
            ref={input}
            aria-label={label}
            placeholder={cn ? "项目、品牌、影片或地点" : "Projects, films or places"}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              select(undefined);
            }}
          />
          {query && (
            <button className={s.clear} onClick={() => reset(category)}>
              {cn ? "清空" : "Clear"}
            </button>
          )}
          <button
            className={s.close}
            aria-label={cn ? "关闭搜索" : "Close search"}
            onClick={() => ref.current?.close()}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
            >
              <path d="m4 4 16 16M4 20 20 4" />
            </svg>
          </button>
        </div>
        <div className={s.filters} role="group" aria-label={cn ? "搜索范围" : "Search in"}>
          {scopes.map((key) => (
            <button
              key={key}
              aria-pressed={category === key}
              onClick={() => {
                setCategory(key);
                select(undefined);
              }}
            >
              {(key === "studio" && seriesPath) || (key === "projects" && scope === "projects")
                ? cn
                  ? "本组"
                  : "Series"
                : labels[key][cn ? 0 : 1]}
            </button>
          ))}
          <small>
            {catalog &&
              (cn ? items.length + " 条结果" : items.length + (items.length === 1 ? " result" : " results"))}
          </small>
        </div>
        <div className={s.body}>
          {entry ? (
            <>
              <div ref={results} className={s.results} data-filtered={!!query.trim()}>
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={destination(item)}
                    prefetch={false}
                    data-selected={entry === item}
                    aria-current={item.href === current ? "page" : undefined}
                    onPointerMove={(e) => {
                      if (e.pointerType === "mouse" && item !== entry) {
                        pointer.current = true;
                        select(item.href);
                      }
                    }}
                    onFocus={() => select(item.href)}
                    onClick={follow}
                  >
                    <Image src={item.image} width={88} height={56} alt="" />
                    <div>
                      <small>
                        {item.label[language]}
                        {item.href === current && (cn ? "　·　当前页" : "　·　Current")}
                      </small>
                      <strong>{item.title[language]}</strong>
                      {query.trim() && <p>{item.description[language]}</p>}
                    </div>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      aria-hidden
                    >
                      <path d="M4 16 16 4M4 4h12v12" />
                    </svg>
                  </Link>
                ))}
              </div>
              <Link
                href={destination(entry)}
                prefetch={false}
                tabIndex={-1}
                aria-hidden="true"
                className={s.preview}
                onClick={follow}
              >
                <div key={entry.href}>
                  <Image width={520} height={325} src={entry.image} alt="" />
                  <small>{entry.label[language]}</small>
                  <strong>{entry.title[language]}</strong>
                  <p>{entry.description[language]}</p>
                </div>
              </Link>
            </>
          ) : (
            <div className={s.empty}>
              {!catalog ? (
                failed ? (
                  cn ? (
                    "作品目录加载失败"
                  ) : (
                    "Couldn’t load the index"
                  )
                ) : cn ? (
                  "正在载入作品…"
                ) : (
                  "Loading work…"
                )
              ) : (
                <>
                  <strong>{cn ? "没有找到匹配的作品" : "No matching work"}</strong>
                  <button onClick={() => reset("all")}>{cn ? "查看全部作品" : "Show all work"}</button>
                </>
              )}
              {failed && (
                <Link href="/projects" onClick={follow}>
                  {cn ? "浏览项目" : "Browse projects"}
                </Link>
              )}
            </div>
          )}
        </div>
        <p className="sr-only" role="status">
          {catalog && [items.length, entry?.title[language]].join(" · ")}
        </p>
        <div className={s.hint} aria-hidden="true">
          <span>
            ↑ ↓　{cn ? "浏览" : "Browse"}　　 ↵　{cn ? "打开" : "Open"}　　 Esc　{cn ? "关闭" : "Close"}
          </span>
          Leo Li　/　Portfolio
        </div>
      </div>
    </dialog>
  );
}
