import type { ReactNode } from "react";

const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  map: "M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15m6-12v15",
  book: "M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4Q17 2 12 6v15M5 9l4 1m6 0 4-1",
  sound: "M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q6 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6",
  game: "M7 6h10q3 0 4 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 4-6Zm-2 5h5m-2.5-2.5v5m8-1h.2M18 10h.2",
  pause: "M8 5v14M16 5v14",
  close: "M6 6l12 12M18 6 6 18",
  replay: "M3 10a9 9 0 1 1 1.4 7M3 4v6h6",
  walk: "M15 5a2 2 0 1 1 0-4 2 2 0 1 1 0 4ZM5 11l4-3 4-1 4 5 4 1M13 7l-3 7 5 3 1 5m-6-8-2 4-5 3",
  home: "M3 11l9-8 9 8M5 10v11h14V10m-9 11v-8h4v8",
  check: "M4 13l5 5L21 5",
  zoom: "M16 16l6 6M9 5v8m-4-4h8M17 9a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  eye: "M1.5 12Q12 -3 22.5 12Q12 27 1.5 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "pause" ? 3.5 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Pinwheel() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" aria-hidden>
      {[0, 90, 180, 270].map((deg, i) => (
        <g key={deg} transform={"rotate(" + deg + " 24 24)"}>
          <path d="M24 24 6 4 22 4Q30 5 24 24" fill={["#ffb13e", "#d95830", "#f6c95d", "#ef7536"][i]} />
          <path d="M24 24 19 9Q18 5 22 4L6 4Z" fill="#fff7ca" opacity=".65" />
        </g>
      ))}
      <circle cx="24" cy="24" r="3" fill="#ffe7a3" stroke="#883e21" />
    </svg>
  );
}

const pieces: Record<string, ReactNode> = {
  土豆: (
    <>
      <path d="M14 38C12 22 28 10 43 12S71 28 64 46 42 70 24 60Q13 54 14 38" fill="#e4a659" />
      <path d="M22 31q6-12 18-11" stroke="#ffe0a0" strokeWidth="6" />
      <path d="M44 35h1m6 13h1M29 48h1" strokeWidth="6" />
    </>
  ),
  鸡蛋: (
    <>
      <path d="M17 46C17 29 29 8 40 8S63 29 63 46a23 23 0 0 1-46 0" fill="#ffe8be" />
      <ellipse cx="40" cy="46" rx="15" ry="14" fill="#fd9c24" />
    </>
  ),
  五花肉: (
    <>
      <path fill="#c24e34" d="M8 23 32 12 71 23V56L49 69 8 55Z" />
      <path d="M9 24 49 35 70 24V35L49 46 9 35ZM9 43 49 54 70 43V49L49 61 9 49Z" fill="#ffdeb1" stroke="none" />
      <path d="M8 23 49 35 71 23M49 35V68" fill="none" />
    </>
  ),
  弹珠: (
    <>
      <circle cx="40" cy="40" r="27" fill="#50b7bf" />
      <path d="M16 49C47 64 32 15 62 26 35 27 56 72 16 49" fill="#ee5931" />
      <circle cx="30" cy="27" r="7" fill="#fff" stroke="none" />
    </>
  ),
  纸飞机: <path d="M6 37 72 10 51 69 34 51 21 63 25 46ZM25 46 66 15 34 51" fill="#d2eee7" />,
  太阳: (
    <>
      <circle cx="40" cy="40" r="20" fill="#ffb72e" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} transform={"rotate(" + i * 45 + " 40 40)"} d="M40 12V5" strokeWidth="5" />
      ))}
    </>
  ),
  小鱼: (
    <>
      <path d="M9 39Q35 7 55 33L70 21 67 58 54 48Q26 72 9 39" fill="#f28137" />
      <circle cx="24" cy="36" r="3" />
    </>
  ),
  叶子: <path d="M15 63Q0 23 68 8 78 77 15 63ZM8 72 54 27M32 47 33 32M39 40 53 41" fill="#89b451" />,
};
export function Token({ name }: { name: string }) {
  const shirt = ["红外套", "蓝外套", "黄外套", "绿外套", "紫外套", "白外套"].indexOf(name);
  return (
    <svg
      viewBox="0 0 80 80"
      fill="#5a3120"
      stroke="#583722"
      strokeWidth="2.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      {shirt < 0 ? (
        pieces[name]
      ) : (
        <>
          <path
            fill={["#e75038", "#5998d9", "#f6ba38", "#3c9670", "#a48bcc", "#fffcdd"][shirt]}
            d="M7 20 29 9Q40 17 51 9L73 20 75 58 62 60 56 35 59 70H21L24 35 18 60 5 58Z"
          />
          <path d="M28 11 40 24 52 11M40 24V69M24 45h10m12 0h10" fill="none" />
        </>
      )}
    </svg>
  );
}
