"use client";

import { useLayoutEffect, useState } from "react";
import { methodHref, workMethods } from "@/data/workMethods";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import Link from "./BrandLink";
import s from "./MethodNotes.module.css";

export function MethodNotes({ page }: { page: "home" | "profile" }) {
  const { language } = useLanguage();
  const cn = language === "cn";
  const [active, select] = useState(0);
  const note = workMethods[active];
  useLayoutEffect(() => {
    function restore() {
      const id = location.hash === "#working" && new URLSearchParams(location.search).get("note");
      const index = workMethods.findIndex((item) => item.id === (id || history.state?.leoNote));
      if (index >= 0) select(index);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  return (
    <section className={s.notes} id="working" aria-label={cn ? "我的工作方式" : "How I work"}>
      <div className={s.choices} role="group" aria-label={cn ? "选择工作手记" : "Choose a field note"}>
        {workMethods.map((entry, i) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={i === active}
            aria-controls="working-note"
            onClick={() => {
              select(i);
              const url = new URL(location.href);
              if (url.hash === "#working") url.searchParams.set("note", entry.id);
              history.replaceState({ ...history.state, leoNote: entry.id }, "", url);
            }}
          >
            <small aria-hidden>0{i + 1}</small>{entry.label[language]}
          </button>
        ))}
        <i style={{ transform: "translateX(" + active * 100 + "%)" }} aria-hidden />
      </div>
      <div aria-live="polite" aria-atomic="true" id="working-note">
        <div className={s.note} key={note.id}>
          <h3>{note[language]}</h3>
          <p>{cn ? note.text : note.translation}</p>
          <Link href={methodHref(note, page)} prefetch={false}>
            {note.project[language]} <Arrow angle={-45} size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
