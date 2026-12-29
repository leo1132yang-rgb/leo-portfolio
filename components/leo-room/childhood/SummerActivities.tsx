"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { type Moment } from "./journey";
import { summerRenderer } from "./drawSummer";
import { H, W, rules, SummerPlay, type Tone } from "./summerPlay";
import { Icon, Pinwheel, Token } from "./SummerIcons";
import s from "./summer.module.css";

export type ActivityProps = {
  moment: Moment;
  paused: boolean;
  sound: (cue: Tone) => void;
  finish: (stars: number, summary: string) => void;
};

function ArcadeBoard({ moment, paused, sound, finish }: ActivityProps) {
  const [game] = useState(() => new SummerPlay(moment, sound));
  const [hud, setHud] = useState(() => game.hud);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<() => void>(null);
  const [launched, setLaunched] = useState(false);
  const result = useRef(finish);
  result.current = finish;
  const mode = game.mode;
  const action = (x?: number, y?: number) => {
    game.act(x, y);
    setLaunched(true);
    canvas.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!canvas.current) return;
    paint.current = summerRenderer(canvas.current, game);
    paint.current();
  }, [game]);

  useEffect(() => {
    if (paused) return;
    let raf = 0,
      last = 0,
      delay = 0,
      lastHud = "";
    const loop = (now: number) => {
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      game.update(dt);
      paint.current?.();
      const next = game.hud;
      const key = [next.score, next.moves, next.combo, next.note, game.ball.vy === 0].join("/");
      if (key !== lastHud) {
        setHud(next);
        lastHud = key;
      }
      if (game.done) {
        delay += dt;
        if (delay > 0.68) {
          const reward = {
            arcade: "收集 15 枚金币",
            fishing: "钓到 3 只小龙虾",
            fire: "红薯烤好了",
            catch: "接住 8 个果子",
          };
          result.current(
            game.stars,
            mode === "marbles" ? game.moves + " 杆清场" : reward[mode] + " · " + game.misses + " 次失误",
          );
          return;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const clear = () => {
      game.left = game.right = false;
      last = 0;
    };
    const key = (e: KeyboardEvent) => {
      const down = e.type === "keydown";
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowLeft", "KeyA"].includes(e.code)) game.left = down;
      else if (["ArrowRight", "KeyD"].includes(e.code)) game.right = down;
      else if (e.code === "Space" || e.code === "Enter") {
        if ((e.target as HTMLElement)?.closest("button")) return;
        if (down && !e.repeat) action();
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", clear);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clear();
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", clear);
    };
  }, [game, paused, mode]);

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * H) / box.height] as const;
  }
  const serve = mode === "arcade" && !game.ball.vy && !game.done;
  const label = serve
    ? launched
      ? "再发一球"
      : "投币发球"
    : mode === "catch"
      ? "开始接果子"
      : mode === "fire"
        ? "翻面"
        : mode === "fishing"
          ? "放线"
          : "弹射";
  const showStart = serve || (!launched && mode === "catch");
  return (
    <div className={s.activity}>
      <div className={s.progress} aria-live="polite">
        <span>
          {mode === "marbles"
            ? "出圈"
            : mode === "fishing"
              ? "上钩"
              : mode === "catch"
                ? "接住"
                : mode === "arcade"
                  ? "金币"
                  : "翻面"}{" "}
          <b>
            {hud.score} / {hud.target}
          </b>
        </span>
        <span>
          {mode === "marbles" ? "杆数" : "失误"} <b>{hud.moves}</b>
        </span>
        {hud.combo >= 2 && <em>连击 ×{hud.combo}</em>}
      </div>
      <div className={s.board}>
        <canvas
          ref={canvas}
          width={W * 2}
          height={H * 2}
          tabIndex={0}
          aria-label={moment.name + "。" + rules[mode].join("")}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.focus({ preventScroll: true });
            game.steer(...point(e));
            if (mode !== "marbles") action(...point(e));
          }}
          onPointerMove={(e) => {
            if (e.isPrimary && (e.pointerType === "mouse" || e.buttons)) game.steer(...point(e));
          }}
          onPointerUp={(e) => {
            if (e.isPrimary && mode === "marbles" && e.currentTarget.hasPointerCapture(e.pointerId))
              action(...point(e));
          }}
        />
        {showStart && (
          <button className={s.startRound} onClick={() => action()}>
            {label} ▸
          </button>
        )}
        {hud.note && <div className={s.bubble}>{hud.note}</div>}
      </div>
      <div className={s.tips}>
        <div>
          {rules[mode][0]}
          <small>{rules[mode][1]}</small>
        </div>
        {!showStart && mode !== "catch" && mode !== "arcade" && (
          <button className={s.soft} onClick={() => action()}>
            {label}
          </button>
        )}
      </div>
    </div>
  );
}

function shuffled<T>(items: T[]) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function MemoryPairs({ moment, sound, finish, paused }: ActivityProps) {
  const food = moment.id === "grandpa-cooks",
    cards = moment.id === "cards";
  const [pieces] = useState(() => {
    const symbols = food
      ? ["土豆", "鸡蛋", "五花肉"]
      : cards
        ? ["弹珠", "纸飞机", "太阳", "小鱼", "叶子"]
        : ["红外套", "蓝外套", "黄外套", "绿外套", "紫外套", "白外套"];
    return shuffled([...symbols, ...symbols]);
  });
  const [flipped, flip] = useState<number[]>([]);
  const [won, win] = useState<number[]>([]);
  const [moves, move] = useState(0);
  const matched = flipped.length === 2 && pieces[flipped[0]] === pieces[flipped[1]];
  const finished = useRef(finish);
  finished.current = finish;
  useEffect(() => {
    if (paused || flipped.length !== 2) return;
    const timer = window.setTimeout(
      () => {
        if (matched) {
          if (won.length + 2 === pieces.length) {
            finished.current(
              moves <= pieces.length ? 3 : moves <= pieces.length * 1.6 ? 2 : 1,
              moves + " 次翻牌 · " + pieces.length / 2 + " 对全部找齐",
            );
            return;
          }
          win([...won, ...flipped]);
        }
        flip([]);
      },
      matched ? 390 : 850,
    );
    return () => window.clearTimeout(timer);
  }, [flipped, won, matched, paused, moves, pieces]);
  function turn(i: number) {
    if (flipped.length === 2 || won.includes(i) || flipped.includes(i)) return;
    if (flipped.length === 1) {
      move((n) => n + 1);
      sound(pieces[i] === pieces[flipped[0]] ? "hit" : "pop");
    } else sound("turn");
    flip([...flipped, i]);
  }
  return (
    <div className={s.activity}>
      <div className={s.progress} aria-live="polite">
        配对 {won.length / 2} / {pieces.length / 2}
        <span>翻牌 {moves} 次</span>
      </div>
      <div className={s.deck} data-pack={cards ? "round" : food ? "food" : "coats"}>
        {pieces.map((name, i) => {
          const visible = flipped.includes(i) || won.includes(i);
          return (
            <button
              key={i}
              className={s.card}
              data-open={visible}
              data-done={won.includes(i)}
              aria-label={visible ? name + " " + (i + 1) : "翻开第 " + (i + 1) + " 张"}
              aria-pressed={visible}
              onClick={() => turn(i)}
            >
              {visible ? (
                <>
                  <Token name={name} />
                  <span>{name}</span>
                </>
              ) : (
                <Pinwheel />
              )}
            </button>
          );
        })}
      </div>
      <div className={s.tips}>
        <div>
          {food
            ? "翻出两份相同的食材，帮爷爷备好晚饭。"
            : cards
              ? "翻开两张圆卡，找到相同的图案。"
              : "记住颜色，把同款的两件衣服收在一起。"}
          <small>{pieces.length} 次以内配齐得三星。</small>
        </div>
      </div>
    </div>
  );
}

function PhotoPuzzle({ moment, paused, sound, finish }: ActivityProps) {
  const [pieces, arrange] = useState(() => {
    const list = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    if (list.every((v, i) => v === i)) list.reverse();
    return list;
  });
  const [chosen, choose] = useState(-1),
    [moves, move] = useState(0),
    [preview, peek] = useState(false);
  const correct = pieces.filter((v, i) => v === i).length;
  const final = useRef(finish);
  final.current = finish;
  useEffect(() => {
    if (correct !== 9 || paused) return;
    const id = setTimeout(() => final.current(moves <= 9 ? 3 : moves <= 15 ? 2 : 1, moves + " 步拼回照片"), 850);
    return () => clearTimeout(id);
  }, [moves, correct, paused]);
  function swap(i: number) {
    if (correct === 9) return;
    if (chosen < 0) {
      choose(i);
      sound("turn");
      return;
    }
    if (i !== chosen) {
      const next = pieces.slice();
      [next[chosen], next[i]] = [pieces[i], pieces[chosen]];
      arrange(next);
      move((v) => v + 1);
      sound(next[i] === i || next[chosen] === chosen ? "hit" : "turn");
    }
    choose(-1);
  }
  return (
    <div className={s.activity}>
      <div className={s.progress}>
        <span>已归位 {correct} / 9</span>
        <span>{moves} 步</span>
        <button className={s.preview} aria-pressed={preview} onClick={() => peek(!preview)}>
          <Icon name="eye" />
          {preview ? "继续拼" : "看原图"}
        </button>
      </div>
      <div className={s.puzzle} data-complete={preview || correct === 9}>
        {pieces.map((v, i) => {
          const tile = preview ? i : v;
          return (
            <button
              key={i}
              onClick={() => swap(i)}
              disabled={preview}
              aria-pressed={chosen === i}
              aria-label={`第${i + 1}格，照片第${tile + 1}块`}
              style={{
                backgroundImage: "url(" + moment.art + ")",
                backgroundPosition: (tile % 3) * 50 + "% " + Math.floor(tile / 3) * 50 + "%",
              }}
            >
              {!preview && correct !== 9 && i === tile && <Icon name="check" />}
            </button>
          );
        })}
      </div>
      <div className={s.tips}>
        <div>
          依次点两块照片交换位置，对勾表示已经归位。<small>9 步内拼好得三星。</small>
        </div>
      </div>
    </div>
  );
}

function LookCloser({ moment, finish, sound }: ActivityProps) {
  const [found, setFound] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [misses, setMisses] = useState(0);
  const bugs = moment.id === "cicada";
  // Pick hiding places on the bark or in the garden, away from faces and sky.
  const [spots] = useState(() =>
    shuffled(
      bugs
        ? [
            [11, 20],
            [27, 19],
            [52, 12],
            [72, 26],
            [89, 18],
            [80, 49],
            [92, 68],
            [76, 81],
          ]
        : [
            [10, 63],
            [27, 57],
            [32, 82],
            [45, 89],
            [15, 85],
            [81, 54],
            [92, 72],
            [68, 84],
          ],
    ).slice(0, 4),
  );
  return (
    <div className={s.activity}>
      <div className={s.progress}>
        找到 {found.length} / 4 <span>点空 {misses} 次</span>
        <button className={s.preview} aria-pressed={hint} onClick={() => setHint(true)}>
          提示
        </button>
      </div>
      <div
        className={s.seek}
        style={{ backgroundImage: "url(" + moment.art + ")" }}
        onClick={() => {
          setMisses((n) => n + 1);
          sound("pop");
        }}
      >
        {spots.map(([x, y], i) => (
          <button
            key={i}
            style={{ left: x + "%", top: y + "%" }}
            aria-label={(bugs ? "知了" : "红薯") + (i + 1)}
            data-hint={hint}
            data-found={found.includes(i)}
            onClick={(e) => {
              e.stopPropagation();
              if (found.includes(i)) return;
              sound("hit");
              setFound([...found, i]);
              if (found.length === 3)
                finish(hint ? 1 : misses <= 2 ? 3 : 2, "找到全部" + (bugs ? "知了" : "红薯"));
            }}
          >
            {found.includes(i) ? (
              <Icon name="check" />
            ) : bugs ? (
              <svg viewBox="0 0 64 64" fill="#442611" stroke="#211b0e" strokeWidth="2">
                <ellipse cx="32" cy="31" rx="10" ry="23" />
                <circle cx="32" cy="16" r="10" />
                <path d="M29 24Q6 25 10 60Q27 53 29 24 M35 24Q58 25 54 60Q37 53 35 24" fill="#d3b278ab" />
                <path d="M16 51 25 29M48 51 39 29M25 34H39M25 40H39" stroke="#cb8a35" />
              </svg>
            ) : (
              <svg viewBox="0 0 64 64">
                <path d="M8 53C5 9 41 39 56 8Q60 45 8 53" fill="#ab402b" stroke="#62251d" strokeWidth="3" />
                <path d="M14 43Q20 29 35 31" stroke="#e99960" fill="none" strokeWidth="4" />
              </svg>
            )}
          </button>
        ))}
      </div>
      <div className={s.tips}>
        找出画中藏着的四枚{bugs ? "知了" : "红薯"}贴纸。不用提示、点空不超过 2 次得三星。
      </div>
    </div>
  );
}

export function SummerActivities(props: ActivityProps) {
  switch (props.moment.mode) {
    case "pairs":
      return <MemoryPairs {...props} />;
    case "puzzle":
      return <PhotoPuzzle {...props} />;
    case "seek":
      return <LookCloser {...props} />;
    default:
      return <ArcadeBoard {...props} />;
  }
}
