import { useState } from "react";
import type { Study } from "@/data/eventCases";
import type { StudySlug } from "@/data/eventIndex";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import { number } from "./Work";
import b from "./Brand.module.css";
import a from "./Work.module.css";
import s from "./EventCase.module.css";

// The plan uses a 600 × 360 grid. Each curve connects the previous stop to the next.
const bends: Record<StudySlug, string[]> = {
  futu: ["M14 170", "Q194 180", "Q328 58", "C561 93 565 255", "Q311 286"],
  okx: ["M300 348", "C183 312 108 310", "Q108 89", "Q298 48", "C490 89 493 138"],
  slope: ["M25 219", "C197 219 215 171", "C385 171 404 219"],
  fold: ["M24 119", "L197 220", "L402 220"],
  moss: ["M40 319 Q55 284", "C226 244 166 105", "C420 70 369 258"],
};

function Fixtures({ slug }: { slug: StudySlug }) {
  switch (slug) {
    case "futu":
      return (
        <>
          <path d="M37 122V84Q37 32 89 32H514Q563 32 563 80V278Q563 328 514 328H89Q37 328 37 277V217" />
          <path d="M151 32q0 26 81 26t93-26M162 32q0 16 70 16t82-16M347 32v23h154v-23M38 230h60q50 0 50 60v38" />
          <circle cx="82" cy="92" r="24" />
          <circle cx="245" cy="262" r="49" />
          <circle cx="245" cy="262" r="43" />
          <path d="M376 175h132v12H376z" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={381 + i * 43} y="45" width="28" height="14" />
              {[0, 1, 2, 3].map((j) => (
                <rect key={j} x={375 + j * 40} y={211 + i * 39} width="15" height="12" rx="3" />
              ))}
            </g>
          ))}
        </>
      );
    case "okx":
      return (
        <>
          <path d="M245 315H43V34h514v281H355M43 153h63m47 0h41v-26M43 261h23v-75H43M239 34v13M263 105v68h95m73 0h126M416 315V199h-35M355 315v-23M245 315v-23M201 242v-30h162v20H201M324 34v19h178V34" />
          <path d="M77 64h75v18H77zM72 102h43v16H72z" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={"M" + (328 + i * 19) + " 130h9v7h-9zm0 17h9v7h-9z"} />
          ))}
          {[450, 525].map((x) => (
            <g key={x}>
              <circle cx={x} cy="277" r="15" />
              <circle cx={x} cy="194" r="10" />
            </g>
          ))}
        </>
      );
    case "slope":
      return (
        <>
          <path d="M48 172V39h504v133h-91v-35H140v35zM151 170h298v17H151zM56 48h488v22H56zM78 90h47v42H78zM475 90h47v42h-47z" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={200 + i * 100} cy="106" r="17" />
              <circle cx={200 + i * 100} cy="106" r="10" />
              <circle cx={200 + i * 100} cy="261" r="21" />
              <circle cx={200 + i * 100} cy="261" r="16" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <path key={i} d={"M38 " + (306 + i * 9) + "q22 -8 44 0" + "t44 0".repeat(11)} />
          ))}
        </>
      );
    case "fold":
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={"translate(" + (42 + i * 86) + " 0)"}>
              <path d="M0 78l43-37 43 37M0 86l43-37 43 37M0 270h86v42H0z" />
              {i !== 1 && i !== 4 && <path d="M4 152h78v32H4zM17 157h24v22H17zM54 161h19v18H54z" />}
              <path d="M0 270l86 42m0-42L0 312" />
            </g>
          ))}
        </>
      );
    case "moss":
      return (
        <>
          <path d="M32 248V37H568V318H141M40 60q26 20 52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0M50 177h128v30H50zM217 132h150v30H217zM425 177h114v30H425z" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={75 + i * 38} cy="191" r="6" />
              <circle cx={249 + i * 44} cy="147" r="6" />
              <circle cx={446 + i * 34} cy="191" r="6" />
            </g>
          ))}
          <circle cx="294" cy="247" r="14" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} transform={"rotate(" + i * 72 + " 294 247)"} cx="295" cy="223" rx="39" ry="42" />
          ))}
        </>
      );
  }
}

export function VisitorPlan({
  slug,
  stops,
  showPlan,
}: {
  slug: StudySlug;
  stops: Study["stops"];
  showPlan?: () => void;
}) {
  const { language } = useLanguage(),
    cn = language === "cn";
  const [active, select] = useState(0);
  const station = stops[active];
  return (
    <>
      <div className={s.plan}>
        <svg viewBox="0 0 600 360" aria-hidden>
          <g className={s.fixtures}>
            <Fixtures slug={slug} />
          </g>
          <g fill="none" stroke="currentColor" strokeWidth="3">
            {stops.map((stop, i) => {
              const start = stops[i - 1];
              const d =
                (i ? "M" + start.x + " " + start.y + " " : "") + bends[slug][i] + " " + stop.x + " " + stop.y;
              return (
                <g key={i}>
                  <path d={d} strokeDasharray="5 7" opacity=".5" />
                  <path
                    d={d}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={i <= active ? 0 : 1}
                    className={s.line}
                  />
                </g>
              );
            })}
          </g>
        </svg>
        {stops.map((stop, i) => (
          <button
            type="button"
            aria-pressed={active === i}
            aria-label={number(i + 1) + " · " + stop.title[language]}
            key={i}
            onClick={() => select(i)}
            style={{ left: stop.x / 6 + "%", top: stop.y / 3.6 + "%" }}
          >
            {number(i + 1)}
          </button>
        ))}
      </div>
      <div className={s.tour}>
        <p className={b.eyebrow}>02　/　Visitor journey</p>
        <h2>{cn ? "参观动线" : "Visitor journey"}</h2>
        <div className={s.step} aria-live="polite" aria-atomic="true">
          <div key={active}>
            <h3>
              {number(active + 1)}　{station.title[language]}
            </h3>
            <p className={a.body}>{station.body[language]}</p>
          </div>
        </div>
        <div className={s.move}>
          <button
            type="button"
            aria-label={cn ? "上一站" : "Previous stop"}
            onClick={() => select((active + stops.length - 1) % stops.length)}
          >
            <Arrow angle={180} size={18} />
          </button>
          <span>
            {number(active + 1)} / {number(stops.length)}
          </span>
          <button
            type="button"
            aria-label={cn ? "下一站" : "Next stop"}
            onClick={() => select((active + 1) % stops.length)}
          >
            <Arrow size={18} />
          </button>
          {showPlan && (
            <button className={s.original} type="button" onClick={showPlan}>
              {cn ? "查看原图" : "Original plan"}
              <Arrow size={15} angle={-45} />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
