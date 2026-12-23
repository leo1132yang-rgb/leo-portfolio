"use client";

import { type ReactNode } from "react";
import { useLanguage } from "../LanguageProvider";
import { WorkPage, number } from "../brand/Work";
import { practice } from "@/data/portfolioProjects";
import s from "./Practice.module.css";

type Case = (typeof practice)[number];

export function Practice({
  id,
  title,
  intro,
  children,
}: {
  id: Case["id"];
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const item = practice.find((p) => p.id === id)!;
  const kind = {
    "brand-strategy": { cn: "品牌项目", en: "Brand project" },
    "integrated-marketing": { cn: "新品上市策划", en: "Product launch" },
    "user-operations": { cn: "企业内部项目", en: "In-house project" },
  }[id][language];
  return (
    <WorkPage id={id} title={title} intro={intro} eyebrow={item.title[language] + "　 /　 " + kind}>
      <div className={s.page} data-practice={id}>
        {children}
      </div>
    </WorkPage>
  );
}

export function Choices({
  name,
  labels,
  value,
  onChange,
}: {
  name: string;
  labels: string[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className={s.choices} role="group" aria-label={name}>
      {labels.map((label, i) => (
        <button type="button" key={i} aria-pressed={value === i} onClick={() => onChange(i)}>
          <small aria-hidden>{number(i + 1)}</small>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Journal({ rows }: { rows: [string, string, string][] }) {
  return (
    <ol className={s.journal}>
      {rows.map(([label, title, body], i) => (
        <li key={i}>
          <small>{label}</small>
          <h3>{title}</h3>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  );
}
