import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Arrow, Signature } from "../brand/Brand";
import s from "./ProfileCamera.module.css";

type Frame = { number: string; title: string; date: string; location: string; scene: string };

type Props = {
  frames: Frame[];
  selected: string;
  onChange: (number: string) => void;
  onRead: () => void;
};

export function ProfileCamera({ frames, selected, onChange, onRead }: Props) {
  const cn = useLanguage().language === "cn";
  const index = frames.findIndex((item) => item.number === selected);
  const frame = frames[index];
  const arc = useId();
  const [shooting, setShooting] = useState(false);
  const grip = useRef<HTMLImageElement>(null);
  const rig = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = rig.current!;
    function finish(event: AnimationEvent) {
      if (event.target === element) setShooting(false);
    }
    element.addEventListener("animationend", finish);
    element.addEventListener("animationcancel", finish);
    return () => {
      element.removeEventListener("animationend", finish);
      element.removeEventListener("animationcancel", finish);
    };
  }, []);
  const next = cn ? "下一段经历" : "Next chapter";
  const previous = cn ? "上一段经历" : "Previous chapter";
  const read = cn ? "查看这段经历" : "Read this chapter";
  function turn(step: number) {
    onChange(frames[(index + step + frames.length) % frames.length].number);
  }

  function shoot() {
    turn(1);
    if (grip.current?.naturalWidth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      setShooting(true);
  }

  return (
    <div
      className={s.camera}
      role="group"
      aria-label={cn ? "履历相机" : "Career camera"}
      data-frame={frame.number}
    >
      <div className={s.composition} data-shooting={shooting}>
        <div className={s.portrait}>
          <img
            src="/profile/leo-studio.webp"
            alt={cn ? "戴圆框眼镜的李阳，个人肖像" : "Illustrated portrait of Leo Li in round glasses"}
            width={896}
            height={896}
          />
        </div>
        <div className={s.handWindow} aria-hidden="true">
          <div className={s.grip}>
            {/* Both layers use the same texture. The index finger pivots at its knuckle. */}
            <img ref={grip} alt="" src="/profile/camera-grip.webp" width={800} height={800} draggable={false} />
            <img
              className={s.finger}
              alt=""
              src="/profile/camera-grip.webp"
              width={800}
              height={800}
              draggable={false}
            />
          </div>
        </div>
        <button
          className={s.body}
          type="button"
          title={next}
          aria-label={cn ? "按下快门，切换到下一段经历" : "Press the shutter for the next chapter"}
          onClick={shoot}
        >
          <span className={s.rig} ref={rig} aria-hidden="true">
            <span className={s.dial} />
            <span className={s.shutter} />
            <span className={s.case}>
              <span className={s.front}>
                <span className={s.cover} />
                <Signature />
                <span className={s.finder} />
              </span>
              <span className={s.counter}>{frame.number}</span>
              <span className={s.lens}>
                <span
                  className={s.barrel}
                  style={{ transform: "rotate(" + (index * 360) / frames.length + "deg)" }}
                >
                  <span />
                </span>
                <svg className={s.bezel} viewBox="0 0 280 280">
                  <defs>
                    <path id={arc + "top"} d="M 38 140 A 102 102 0 0 1 242 140" />
                    <path id={arc + "bottom"} d="M 28 140 A 112 112 0 0 0 252 140" />
                  </defs>
                  <text textAnchor="middle">
                    <textPath href={"#" + arc + "top"} startOffset="50%">
                      LEO LI　•　35 mm　1:2
                    </textPath>
                    <textPath href={"#" + arc + "bottom"} startOffset="50%">
                      N° {frame.number}　/　{frame.date.slice(0, 4)}　•　{frame.location}
                    </textPath>
                  </text>
                  {[1, -1].map((side) => (
                    <g key={side}>
                      {Array.from({ length: 11 }, (_, i) => (
                        <path
                          key={i}
                          transform={`rotate(${(i - 5) * 4 + side * 90} 140 140)`}
                          stroke={i === 5 ? "#ff6939" : "#b6b7b7"}
                          strokeWidth={i === 5 ? 2.5 : 1}
                          d={i % 5 === 0 ? "M140 28v10" : "M140 30v5"}
                        />
                      ))}
                    </g>
                  ))}
                </svg>
                <span className={s.glass}>
                  <img key={frame.number} alt="" src={frame.scene} loading="lazy" />
                  <span className={s.focus} />
                </span>
              </span>
            </span>
          </span>
        </button>
      </div>
      <div className={s.controls}>
        <button type="button" onClick={() => turn(-1)} aria-label={previous}>
          <Arrow angle={180} size={17} />
        </button>
        <button
          type="button"
          className={s.read}
          onClick={onRead}
          aria-controls={"coordinate-" + frame.number}
          title={read}
          aria-label={read + " · " + frame.date + " · " + frame.title}
        >
          <span aria-live="polite" aria-atomic="true">
            <span className={s.year}>{frame.date.split(" ")[0]}</span>
            <span className={s.city}>{frame.location}</span>
          </span>
          <Arrow angle={45} size={15} />
        </button>
        <button type="button" onClick={() => turn(1)} aria-label={next}>
          <Arrow size={17} />
        </button>
      </div>
    </div>
  );
}
