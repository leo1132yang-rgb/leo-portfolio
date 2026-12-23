"use client";
import { useState } from "react";
import { creativeTools } from "@/data/creativeTools";
import { useLanguage } from "../LanguageProvider";
import s from "./HomeStudio.module.css";

export function ToolStrip() {
  const { language } = useLanguage();
  const [pinned, pin] = useState<string>();
  const [hovered, hover] = useState<string>();
  const label = language === "cn" ? "常用工具" : "Tools";
  const toolName = (item: (typeof creativeTools)[number]) =>
    item.id === "jianying" && language === "en" ? "Jianying" : item.name;
  const current = creativeTools.find((item) => item.id === (hovered ?? pinned));
  return (
    <div
      className={s.strip}
      id="tools"
      role="group"
      aria-label={label}
      onPointerLeave={() => hover(undefined)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) pin(undefined);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          pin(undefined);
          hover(undefined);
        }
      }}
    >
      <span aria-hidden>{label}</span>
      {creativeTools.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={toolName(item)}
          aria-pressed={item.id === pinned}
          data-active={item === current}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") hover(item.id);
          }}
          onClick={() => {
            hover(undefined);
            pin(pinned === item.id ? undefined : item.id);
          }}
        >
          <img src={"/icons/tools/" + item.id + ".png"} alt="" width="22" height="22" />
        </button>
      ))}
      <span role="status" className={s.caption}>
        {current && <span key={current.id}>{toolName(current)}　/　{current[language]}</span>}
      </span>
    </div>
  );
}
