import { useLanguage } from "../LanguageProvider";
import s from "./Cases.module.css";

type Layout = "workspace" | "knowledge" | "classroom" | "honours" | "onboarding" | "documents";

// These diagrams must be safe to inspect even when the blur is disabled.
// Only draw generic shapes. Never send the original material to the browser.
function Diagram({ layout }: { layout: Layout }) {
  const banner = layout === "honours" || layout === "onboarding";
  const courses = layout === "classroom";
  const columns = { workspace: 5, knowledge: 1, classroom: 3, honours: 3, onboarding: 4, documents: 2 }[layout];
  const rows = banner ? 1 : courses ? 2 : layout === "workspace" ? 4 : 6;
  const width = (banner ? 640 : 520) / columns;
  const colors = courses
    ? ["#35485b", "#9b704c", "#536461", "#813238", "#689497", "#493639"]
    : banner
      ? ["#e4b68c", "#b98c79", "#e1bb9d", "#966758"]
      : ["#e63561", "#cf235c", "#f27955", "#fe4d75"];
  return (
    <svg viewBox="0 0 700 380" aria-hidden="true" className={s.diagram}>
      <rect width="700" height="380" fill={layout === "honours" ? "#ffefd9" : "#f5f7fa"} />
      {banner ? (
        <>
          <rect width="700" height="155" fill={layout === "honours" ? "#9a5533" : "#659bbd"} />
          <rect x="246" y="54" width="208" height="24" fill="white" />
          <rect x="285" y="95" width="130" height="6" fill="white" />
        </>
      ) : (
        <>
          <rect width="134" height="380" fill="#e3e9ef" />
          <rect x="16" y="15" width="26" height="26" rx="7" fill="#b83254" />
          <rect x="54" y="21" width="62" height="14" fill="#5b636e" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x="19"
              y={79 + i * 31}
              width={i % 3 === 0 ? 93 : 65}
              height="9"
              fill={i === 1 ? "#387eca" : "#909ba7"}
            />
          ))}
          <rect x="162" y="22" width="117" height="14" fill="#505968" />
          <rect x="596" y="16" width="75" height="25" rx="6" fill="#4b97db" />
        </>
      )}
      {Array.from({ length: rows * columns }, (_, i) => (
        <g
          key={i}
          transform={`translate(${(banner ? 37 : 165) + (i % columns) * width},${(banner ? 180 : 65) + Math.floor(i / columns) * (300 / rows)})`}
        >
          {courses || banner ? (
            <>
              <rect width={width - 18} height={banner ? 110 : 89} rx="7" fill={colors[i % colors.length]} />
              <circle cx={(width - 18) / 2} cy="43" r={courses ? 17 : 32} fill="#ffffff88" />
              <rect y={banner ? 131 : 101} width={width * 0.65} height="11" fill="#64707c" />
              <rect y={banner ? 156 : 123} width={width * 0.38} height="7" fill="#a3acb8" />
            </>
          ) : (
            <>
              <rect x="1" y="4" width="27" height="28" rx="6" fill={colors[i % colors.length]} />
              <rect x="39" y="7" width={Math.min(width - 54, 115 + (i % 3) * 45)} height="10" fill="#5a6474" />
              <rect x="39" y="24" width={Math.min(width - 70, 73 + (i % 2) * 20)} height="7" fill="#96a3b0" />
              {columns === 1 && <rect x="407" y="12" width="86" height="10" fill="#859daa" />}
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

export function PrivatePreview({ layout, title }: { layout: Layout; title: string }) {
  const cn = useLanguage().language === "cn";
  const label = cn ? "界面示意 · 隐私内容已隐藏" : "Illustration · Private content hidden";
  return (
    <div className={s.privatePreview} role="img" aria-label={title + " · " + label} data-private-preview={layout}>
      <Diagram layout={layout} />
      <span aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="4" y="10" width="16" height="12" rx="3" />
          <path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v4" />
        </svg>
        {cn ? "隐私保护" : "Private"}
      </span>
    </div>
  );
}
