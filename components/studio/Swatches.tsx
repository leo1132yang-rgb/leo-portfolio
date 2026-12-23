"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import s from "./Studio.module.css";

export function Swatches({ colours }: { colours: string[] }) {
  const cn = useLanguage().language === "cn";
  const [status, setStatus] = useState("");
  async function copyColour(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setStatus((cn ? "已复制 " : "Copied ") + hex);
    } catch {
      setStatus((cn ? "请手动复制 " : "Copy manually ") + hex);
    }
  }
  return (
    <>
      <div className={s.swatches}>
        {colours.map((hex) => (
          <button key={hex} onClick={() => copyColour(hex)} aria-label={(cn ? "复制 " : "Copy ") + hex}>
            <i style={{ background: hex }} />
            {hex}
          </button>
        ))}
      </div>
      <p role="status" className={s.note}>
        {status || (cn ? "点选色块复制色值" : "Select a colour to copy its HEX value")}
      </p>
    </>
  );
}
