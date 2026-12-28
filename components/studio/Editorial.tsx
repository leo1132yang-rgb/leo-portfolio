"use client";
import { ChapterNav } from "@/components/brand/ChapterNav";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { Arrow } from "@/components/brand/Brand";
import { number } from "@/components/brand/Work";
import { type Brand, eventPhoto } from "@/data/studio";
import { coffee, letter, plans, storyboard } from "@/data/editorial";
import s from "./Studio.module.css";
import e from "./Editorial.module.css";

function Letter() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  return (
    <article className={e.sheet}>
      <img
        src="/portfolio/studio/letter.webp"
        data-art="/portfolio/studio/letter.webp"
        alt={cn ? "茶信和信封" : "Tea letter and envelope"}
      />
      <div>
        <span className={s.tag}>WUJIAN　/　{cn ? "随盒茶信 · 第一期" : "The tea letter · No. 01"}</span>
        <h2>{cn ? "水开了，去开窗" : "When it boils, open the window"}</h2>
        {letter.map((p) => (
          <p key={p.en}>{p[l]}</p>
        ))}
        <aside>
          {cn
            ? "在公众号回复「茶信」，把这句话寄给雾间。我们会先回信，得到你的同意才会摘录。"
            : "Send “Tea letter” and your line to Wujian on WeChat. We will write back for permission before sharing a word."}
        </aside>
      </div>
    </article>
  );
}

function Sequence({ brand }: { brand: "slope" | "moss" }) {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const film = brand === "moss";
  const [position, setPosition] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const playing = startedAt !== null;
  const touch = useRef<[number, number] | null>(null);
  const frames = film ? storyboard : coffee;
  const total = frames.length * 4;
  const i = Math.min(frames.length - 1, Math.floor(position / 4));
  const [photo, title, caption, sound] = frames[i];
  const src = eventPhoto(brand, photo);
  function select(n: number) {
    setStartedAt(null);
    setPosition(4 * Math.min(Math.max(n, 0), frames.length - 1));
  }
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => {
      const time = (performance.now() - startedAt) / 1000;
      setPosition(Math.min(time, total));
      if (time >= total) setStartedAt(null);
    }, 100);
    return () => window.clearInterval(timer);
  }, [startedAt, total]);
  return (
    <section
      className={e.sequence}
      data-film={film}
      tabIndex={0}
      aria-label={film ? (cn ? "分镜预演" : "Storyboard preview") : cn ? "图文笔记" : "Carousel"}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          select(i + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div
        className={e.visual}
        onTouchStart={(ev) => {
          touch.current = [ev.touches[0].clientX, ev.touches[0].clientY];
        }}
        onTouchEnd={(ev) => {
          if (!touch.current) return;
          const dx = ev.changedTouches[0].clientX - touch.current[0],
            dy = ev.changedTouches[0].clientY - touch.current[1];
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) select(i + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <img key={src} src={src} data-art={src} alt={title[l]} />
        <span className={s.tag}>
          {film ? "MOSS HOUR" : "SLOPE 07"}　/　{number(i + 1)}
        </span>
        <div key={i}>
          <h2>{title[l]}</h2>
          {!film && <p>{caption[l]}</p>}
        </div>
      </div>
      <div className={e.desk}>
        {film ? (
          <>
            <span className={s.tag}>{cn ? "静帧预演 · 无声" : "Silent animatic"}　/　16″</span>
            <h2>
              {number(i * 4)} — {number((i + 1) * 4)} s
            </h2>
            <p>{caption[l]}</p>
            <p className={s.note}>
              {cn ? "声音设计　" : "Sound　"}
              {sound?.[l]}
            </p>
          </>
        ) : (
          <>
            <span className={s.tag}>{cn ? "小红书发布样稿" : "RedNote draft"}　/　07:00</span>
            <h2>{cn ? "不会选豆子？讲讲你爱吃的早餐" : "Order coffee with your breakfast words"}</h2>
            <p>
              {cn
                ? "我第一次被问到「喜欢什么风味」，想了半天，说了一句，多士烤久一点的味道。店员听懂了。"
                : "When I was first asked what flavours I liked, all I could think to say was “toast left in a little longer.” The barista understood."}
            </p>
            <p>
              {cn
                ? "明早经过海旁，试试不看包装先喝两杯。单线杯、双线杯，喜欢哪杯就在卡上圈一下。翻面看看，和你想的一样吗？"
                : "At the waterfront tomorrow, taste both coffees before looking at the bags. Circle one stripe or two. Turn the card over. Did you guess right?"}
            </p>
            <p className={s.note}>
              {cn ? "#香港咖啡　#通勤早餐　#海旁散步" : "#HongKongCoffee　#Breakfast　#HarbourWalk"}
            </p>
          </>
        )}
        <div className={e.transport}>
          <div className={s.row}>
            {film ? (
              <button
                className={s.action}
                onClick={() => {
                  const offset = position >= total ? 0 : position;
                  setPosition(offset);
                  setStartedAt(playing ? null : performance.now() - offset * 1000);
                }}
              >
                {playing
                  ? cn
                    ? "暂停"
                    : "Pause"
                  : position === total
                    ? cn
                      ? "重播"
                      : "Replay"
                    : cn
                      ? "播放分镜"
                      : "Play board"}
              </button>
            ) : (
              <span className={s.tag} aria-live="polite">
                {number(i + 1)} / {number(frames.length)}
              </span>
            )}
            <div className={s.tools}>
              <button
                aria-label={cn ? "上一张" : "Previous"}
                disabled={i === 0}
                onClick={() => select(i - 1)}
              >
                <Arrow angle={180} />
              </button>
              <button
                aria-label={cn ? "下一张" : "Next"}
                disabled={i === frames.length - 1}
                onClick={() => select(i + 1)}
              >
                <Arrow />
              </button>
            </div>
          </div>
          <div className={e.strip}>
            {frames.map(([photo, name], index) => (
              <button key={photo} aria-current={index === i} onClick={() => select(index)}>
                <img alt={name[l]} src={eventPhoto(brand, photo)} />
              </button>
            ))}
          </div>
          {film && <progress max={total} value={position} aria-label={cn ? "播放进度" : "Time"} />}
        </div>
      </div>
    </section>
  );
}

export function Editorial({ brand }: { brand: Brand }) {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const plan = plans[brand];
  return (
    <>
      <ChapterNav items={[
        ["sample", "内容样稿", "Sample"],
        ["week", "发布计划", "Schedule"],
        ["review", "复盘设计", "Review"],
      ]} />
      <div id="sample">{brand === "wujian" ? <Letter /> : <Sequence brand={brand} />}</div>
      <section id="week" className={s.block}>
        <div className={e.brief}>
          <h2>{cn ? "一周发布计划" : "One editorial week"}</h2>
          <p>{plan.brief[l]}</p>
        </div>
        <div className={e.week}>
          {plan.week.map((item, i) => (
            <div key={i}>
              <span className={s.tag}>DAY　0{[1, brand === "moss" ? 2 : 3, 7][i]}</span>
              <p>{item[l]}</p>
            </div>
          ))}
        </div>
        <div id="review" className={e.brief}>
          <span className={s.tag}>{cn ? "复盘设计 · 尚未投放" : "Measurement plan · Unpublished"}</span>
          <p>{plan.check[l]}</p>
        </div>
      </section>
    </>
  );
}
