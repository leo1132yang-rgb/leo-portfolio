"use client";

import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGlobalAudio } from "@/hooks/useGlobalAudio";
import { ChildhoodReadingOverlay } from "../ChildhoodReadingOverlay";
import { chapters, loadAlbum, numbered, saveAlbum, stops, type Album, type Moment } from "./journey";
import { Icon, Pinwheel } from "./SummerIcons";
import { SummerActivities } from "./SummerActivities";
import type { Tone } from "./summerPlay";
import s from "./summer.module.css";

const VillageWalk = dynamic(() => import("./VillageWalk"), { ssr: false });
const Village = dynamic(() => import("./trail/Village"), {ssr:false,loading:()=><div className={s.trailLoading}><Pinwheel/>正在走进村庄…</div>});
type Screen = "explore" | "cover" | "map" | "play" | "result" | "walk";
type Panel = "pause" | "reader" | "gallery" | null;
const empty: Album = { stamps: [], stars: {} };
const cues: Record<Tone, number[]> = {
  pop: [270],
  glass: [1370, 1810],
  hit: [659, 988],
  miss: [245, 196],
  win: [523, 659, 784, 1047],
  turn: [493],
  water: [330, 440, 620],
};

function useGameSound() {
  const { isEnabled, volume, toggleAudio } = useGlobalAudio();
  const state = useRef({ isEnabled, volume });
  state.current = { isEnabled, volume };
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );
  const sound = useCallback((cue: Tone) => {
    if (!state.current.isEnabled || !state.current.volume || typeof AudioContext === "undefined") return;
    try {
      const context = (audio.current ??= new AudioContext());
      if (context.state === "suspended") void context.resume().catch(() => {});
      cues[cue].forEach((hz, i) => {
        const osc = context.createOscillator(),
          gain = context.createGain(),
          start = context.currentTime + i * (cue === "win" ? 0.105 : 0.046);
        osc.type = cue === "pop" ? "triangle" : "sine";
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.065 * state.current.volume, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (cue === "win" ? 0.52 : 0.21));
        osc.connect(gain).connect(context.destination);
        osc.start(start);
        osc.stop(start + 0.55);
      });
    } catch {
      /* The visual cues work without a Web Audio device. */
    }
  }, []);
  return { sound, isEnabled, toggleAudio };
}

function Stars({ count }: { count: number }) {
  return (
    <span className={s.stars} aria-label={count + " 星"}>
      {[1, 2, 3].map((n) => (
        <i key={n} data-lit={n <= count}>
          ★
        </i>
      ))}
    </span>
  );
}

function Motes() {
  return (
    <div className={s.motes} aria-hidden>
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37 + 13) % 100) + "%",
            top: ((i * 67 + 16) % 92) + "%",
            animationDelay: -i * 0.71 + "s",
            animationDuration: 6 + (i % 6) + "s",
          }}
        />
      ))}
    </div>
  );
}

function Story({ moment, finish, sound }: { moment: Moment; finish: () => void; sound: (tone: Tone) => void }) {
  const [found, setFound] = useState<number[]>([]);
  const clues = moment.details!;
  const current = found.at(-1);
  const done = found.length === clues.length;
  return (
    <div className={s.story}>
      <div className={s.picture}>
        <img src={moment.art} alt={moment.name} draggable={false} />
        {clues.map(([x, y, label], i) => (
          <button
            key={label}
            style={{ left: x + "%", top: y + "%" }}
            aria-pressed={found.includes(i)}
            className={s.pin}
            onClick={() => {
              sound("turn");
              setFound([...found.filter((n) => n !== i), i]);
            }}
          >
            <i>{found.includes(i) ? <Icon name="check" /> : "✦"}</i>
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className={s.script}>
        <p aria-live="polite">{current === undefined ? "轻点画里的两处微光。" : clues[current][3]}</p>
        {done ? (
          <button className={s.gold} onClick={finish}>
            收进记忆册 <Icon name="next" />
          </button>
        ) : (
          <b>{found.length} / 2</b>
        )}
      </div>
    </div>
  );
}

export default function ChildhoodGame({
  onClose,
  initialMemory,
}: {
  onClose: () => void;
  initialMemory?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const [mounted, mount] = useState(false);
  const initial = stops.find((item) => item.id === initialMemory);
  const [screen, show] = useState<Screen>(initialMemory==="village"?"explore":initial ? "play" : "cover");
  const [outing, fromVillage] = useState(false);
  const [reward, setReward] = useState<number>();
  const [chapter, setChapter] = useState(initial?.chapter ?? 0);
  const [index, setIndex] = useState(initial?.index ?? 0);
  const [round, setRound] = useState(0);
  const [panel, setPanel] = useState<Panel>(null);
  const [readerPage, read] = useState(1);
  const [album, setAlbum] = useState<Album>(empty);
  const [warning, warn] = useState(false);
  const [outcome, setOutcome] = useState({ stars: 0, summary: "" });
  const [hidden, setHidden] = useState(false);
  const { sound, isEnabled, toggleAudio } = useGameSound();
  const item = stops[index],
    section = chapters[chapter];
  const next = stops.find((v) => !album.stamps.includes(v.id));
  const complete = album.stamps.length === stops.length;
  const inScene = screen === "play" || screen === "result";
  const readAlbum = useCallback(() => {
    try {
      setAlbum(loadAlbum());
    } catch {
      warn(true);
    }
  }, []);
  useEffect(() => {
    readAlbum();
    mount(true);
  }, [readAlbum]);
  useEffect(() => {
    if (!mounted || screen === "walk") return;
    const node = root.current,
      previous = document.activeElement as HTMLElement | null,
      overflow = document.body.style.overflow;
    const siblings = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== node,
    );
    const inert = siblings.map((el) => el.inert);
    document.body.style.overflow = "hidden";
    siblings.forEach((el) => {
      el.inert = true;
    });
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.body.style.overflow = overflow;
      siblings.forEach((el, i) => {
        el.inert = inert[i];
      });
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [mounted, screen === "walk"]);
  useEffect(() => {
    if (!mounted || screen === "walk") return;
    root.current?.focus({ preventScroll: true });
  }, [screen, mounted, index, round, panel]);
  function explore(){setPanel(null);fromVillage(false);show("explore");}
  function go(m: Moment, village=false) {
    fromVillage(village);
    setPanel(null);
    setChapter(m.chapter);
    setIndex(m.index);
    setRound((r) => r + 1);
    show("play");
    sound("turn");
  }
  function map(at = chapter) {fromVillage(false);
    setChapter(at);
    setPanel(null);
    show("map");
    sound("turn");
  }
  function openPage(page = 1) {
    read(page);
    setPanel("reader");
  }
  function keep(moment:Moment,stars=0){
    const best = Math.max(stars, album.stars[moment.id] || 0);
    const updated = {
      stamps: [...new Set([...album.stamps, moment.id])],
      stars: best ? { ...album.stars, [moment.id]: best } : album.stars,
    };
    setAlbum(updated);
    try {
      saveAlbum(updated);
    } catch {
      warn(true);
    }
    }
  function finish(stars: number, summary: string) {
    keep(item,stars);
    if(outing&&stars>0)setReward(item.index);
    setOutcome({ stars, summary });
    setPanel(null);
    show("result");
    sound("win");
  }
  const leave = useCallback(() => {
    if (panel) {
      setPanel(null);
      return;
    }
    if (screen === "play") {
      setPanel("pause");
      return;
    }
    if (screen === "result") {
      if(outing)explore();else show("map");
      return;
    }
    if (screen === "map") {
      show("cover");
      return;
    }
    onClose();
  }, [panel, screen, onClose,outing]);

  useEffect(() => {
    if (!mounted || screen === "walk") return;
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if(screen==="explore")return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) leave();
        return;
      }
      if (e.key === "Tab") {
        const scope = root.current;
        const nodes = [
          ...(scope?.querySelectorAll<HTMLElement>("button:not(:disabled),[tabindex='0']") ?? []),
        ].filter((el) => el.getClientRects().length && !el.closest("[inert]"));
        const start = nodes[0],
          end = nodes.at(-1);
        if (
          !nodes.includes(document.activeElement as HTMLElement) ||
          (e.shiftKey ? document.activeElement === start : document.activeElement === end)
        ) {
          e.preventDefault();
          (e.shiftKey ? end : start)?.focus();
        }
        return;
      }
      if (panel) return;
      if (screen === "map" && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        setChapter((n) => (n + (e.key === "ArrowLeft" ? 5 : 1)) % 6);
      }
      if (screen === "cover" && e.key === "Enter" && e.target === root.current) {
        e.preventDefault();
        explore();
      }
    };
    window.addEventListener("keydown", keyboard, true);
    return () => window.removeEventListener("keydown", keyboard, true);
  }, [mounted, screen, panel, leave, next]);

  if (!mounted) return null;
  if (screen === "walk")
    return (
      <VillageWalk
        onClose={onClose}
        onMap={() => {
          readAlbum();
          map();
        }}
      />
    );
  const backdrop =
    screen === "cover" ? "/childhood-game/summer/cover.webp" : inScene ? item.art : stops[chapter * 4].art;
  const start = next ?? stops[0];
  const following = complete
    ? stops[index + 1]
    : (stops.slice(index + 1).find((v) => !album.stamps.includes(v.id)) ?? next);
  return createPortal(
    <section
      tabIndex={-1}
      ref={root}
      data-childhood-game
      role="dialog"
      aria-modal="true"
      aria-label="Leo 的童年世界"
      className={s.game}
      data-screen={screen}
    >
      {(screen==="explore"||outing)&&<Village active={screen==="explore"} sound={sound} enabled={isEnabled} toggle={toggleAudio}
        play={m=>go(m,true)} keep={keep} close={()=>show("cover")} album={()=>map(start.chapter)}
        reward={reward} acknowledge={()=>setReward(undefined)}/>}
      {screen!=="explore"&&<>
      <img key={backdrop} className={s.backdrop} src={backdrop} alt="" fetchPriority="high" draggable={false} />
      <div className={s.shade} />
      {screen !== "play" && <Motes />}
      <div className={s.surface} inert={!!panel} aria-hidden={!!panel}>
        <header className={s.top}>
          {screen === "cover" ? (
            <div className={s.brand}>
              <Pinwheel /> LEO’S CHILDHOOD
            </div>
          ) : (
            <button className={s.tool} onClick={() => (screen === "map" ? show("cover") : outing?explore():map())}>
              <Icon name="back" />
              {screen === "map" ? "首页" : outing?"返回村庄":"童年地图"}
            </button>
          )}
          <nav>
            {screen === "play" ? (
              <button className={s.tool} onClick={() => setPanel("pause")} aria-label="暂停">
                <Icon name="pause" />
                暂停
              </button>
            ) : (
              <button className={s.tool} onClick={() => openPage()}>
                <Icon name="book" />
                原画册
              </button>
            )}
            <button className={s.tool} onClick={toggleAudio} aria-label={isEnabled ? "关闭声音" : "打开声音"}>
              <Icon name={isEnabled ? "sound" : "mute"} />
            </button>
            <button className={s.tool} onClick={onClose} aria-label="返回 Leo's Room">
              <Icon name="home" />
              <span>返回房间</span>
            </button>
          </nav>
        </header>
        {screen === "cover" && (
          <main className={s.cover}>
            <div className={s.eyebrow}>
              江西鹰潭 <i /> 白马李家
            </div>
            <h1>
              家门口的
              <br />
              <em>夏天</em>
            </h1>
            <p>那时候，整个世界都在家门口。</p>
            <div className={s.actions}>
              <button className={s.gold} onClick={explore}>
                <Icon name="walk"/> 进村逛逛 <Icon name="next" />
              </button>
              <button className={s.soft} onClick={() => map(start.chapter)}>
                <Icon name="map" />
                童年地图
              </button>
            </div>
            <button className={s.quick} onClick={() => setPanel("gallery")}>
              <Icon name="game" />
              挑个游戏玩 <Icon name="next" />
            </button>
            {album.stamps.length > 0 && <span className={s.saved}>已收集 {album.stamps.length} / 24 段记忆</span>}
          </main>
        )}
        {screen === "map" && (
          <main className={s.map}>
            <div className={s.intro}>
              <span className={s.eyebrow}>
                童年地图 <i /> {numbered(album.stamps.length)} / 24
              </span>
              <h2>{section.label}</h2>
              <p>{section.intro}</p>
            </div>
            <nav className={s.tabs} aria-label="选择章节">
              {chapters.map((ch, i) => (
                <button
                  key={ch.label}
                  aria-label={ch.label}
                  aria-pressed={chapter === i}
                  onClick={() => {
                    sound("turn");
                    setChapter(i);
                  }}
                >
                  <b>{numbered(i + 1)}</b>
                  <span>{ch.label}</span>
                  {stops.slice(4 * i, 4 * i + 4).every((m) => album.stamps.includes(m.id)) && (
                    <Icon name="check" />
                  )}
                </button>
              ))}
            </nav>
            <div className={s.route} key={chapter}>
              <svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden>
                <path
                  d="M0 35 Q180 10 395 89T700 80T1000 86"
                  fill="none"
                  stroke="#ffe5a0"
                  strokeDasharray="8 10"
                  strokeWidth="3"
                />
              </svg>
              {stops.slice(chapter * 4, chapter * 4 + 4).map((m) => (
                <button key={m.id} className={s.print} data-stop={m.id} onClick={() => go(m)}>
                  <img src={m.art} alt="" />
                  <span>
                    <b>{m.name}</b>
                    <small>
                      {m.mode !== "story" && <Icon name="game" />}
                      {m.action} <Icon name="next" />
                    </small>
                  </span>
                  {album.stamps.includes(m.id) && (
                    <i>
                      <Icon name="check" />
                    </i>
                  )}
                  {album.stars[m.id] > 0 && <Stars count={album.stars[m.id]} />}
                </button>
              ))}
            </div>
            <footer className={s.actions}><button className={s.soft} onClick={explore}><Icon name="walk"/>进村</button>
              <button className={s.soft} onClick={() => setPanel("gallery")}>
                <Icon name="game" />
                小游戏
              </button>
              <button className={s.soft} onClick={() => show("walk")}>
                <Icon name="walk" />
                像素散步
              </button>
              <button className={s.gold} onClick={() => map((chapter + 1) % 6)}>
                {chapter === 5 ? "回到开头" : "下一章"}
                <Icon name="next" />
              </button>
            </footer>
          </main>
        )}
        {screen === "play" && (
          <main className={s.stage} key={round} data-mode={item.mode} data-stop={item.id}>
            <div className={s.sceneTitle}>
              <div className={s.eyebrow}>
                {numbered(index + 1)} / 24 <i /> {section.location}
              </div>
              <h2>{item.name}</h2>
              {item.mode !== "story" && <p>{item.caption}</p>}
              {album.stars[item.id] > 0 && (
                <span>
                  最佳 <Stars count={album.stars[item.id]} />
                </span>
              )}
              {item.mode !== "story" && (
                <button className={s.skip} onClick={() => finish(0, "故事回看")}>
                  <Icon name="book" />
                  只看故事
                </button>
              )}
            </div>
            {item.mode === "story" ? (
              <Story moment={item} finish={() => finish(0, "")} sound={sound} />
            ) : (
              <SummerActivities moment={item} sound={sound} finish={finish} paused={!!panel || hidden} />
            )}
          </main>
        )}
        {screen === "result" && (
          <main className={s.result}>
            <button className={s.souvenir} disabled={!item.pages.length} onClick={() => openPage(item.pages[0])}>
              <img src={item.art} alt={item.name} />
              <span>
                {numbered(index + 1)} / 24 · {section.label}
              </span>
              {item.pages.length > 0 && (
                <small>
                  <Icon name="book" />
                  看原画
                </small>
              )}
            </button>
            <div className={s.reward}>
              <div className={s.eyebrow}>
                {complete ? "24 段记忆已集齐" : "已收进记忆册"} <i /> {numbered(album.stamps.length)} / 24
              </div>
              <h2>{item.name}</h2>
              {outcome.stars > 0 && (
                <div className={s.record}>
                  <Stars count={outcome.stars} />
                  {outcome.summary}
                </div>
              )}
              <p>{item.caption}</p>
              <div className={s.actions}>
                <button className={s.gold} onClick={() => outing?explore():(following ? go(following) : map(0))}>
                  {outing?"回村继续逛":following ? "下一站 · " + following.name : "重游童年地图"} <Icon name="next" />
                </button>
                <button className={s.soft} aria-label="再来一次" onClick={() => go(item,outing)}>
                  <Icon name="replay" />
                </button>
              </div>
              {item.pages.length > 0 && (
                <div className={s.pages}>
                  {item.pages.map((n) => (
                    <button key={n} onClick={() => openPage(n)}>
                      <Icon name="book" />
                      原画第 {n} 页
                    </button>
                  ))}
                </div>
              )}
            </div>
          </main>
        )}
        {warning && <div className={s.warning} role="status">浏览器存储不可用，进度仅保留到离开游戏。</div>}
      </div>
      {panel === "gallery" && (
        <div className={s.modal}>
          <section className={s.gallery} role="dialog" aria-label="小游戏">
            <header>
              <h2>挑个游戏玩</h2>
              <button className={s.tool} onClick={leave} aria-label="关闭小游戏列表">
                <Icon name="close" />
              </button>
            </header>
            <div>
              {stops
                .filter((m) => m.mode !== "story")
                .map((m) => (
                  <button key={m.id} onClick={() => go(m)} data-stop={m.id}>
                    <img src={m.art} alt="" />
                    <b>{m.action}</b>
                    <Stars count={album.stars[m.id] || 0} />
                  </button>
                ))}
            </div>
          </section>
        </div>
      )}
      {panel === "pause" && (
        <div className={s.modal}>
          <section className={s.pause} role="dialog" aria-label="暂停菜单">
            <Pinwheel />
            <h2>歇一会儿</h2>
            <button className={s.gold} onClick={leave}>
              继续玩 <Icon name="next" />
            </button>
            <button className={s.soft} onClick={() => go(item,outing)}>
              重新开始
            </button>
            <button className={s.soft} onClick={() => outing?explore():map()}>
              {outing?"回到村庄":"回到童年地图"}
            </button>
            <button className={s.soft} onClick={onClose}>
              返回房间
            </button>
          </section>
        </div>
      )}
      {panel === "reader" && (
        <ChildhoodReadingOverlay open activeId={numbered(readerPage)} onClose={leave} closeLabel="返回童年世界" />
      )}
      </>}
    </section>,
    document.body,
  );
}
