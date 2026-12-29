"use client";

import Link, { useRouteArrival } from "./BrandLink";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useMobileViewport, useReadingPosition } from "@/hooks/useMobileViewport";
import { worldName } from "@/data/worldCopy";
import s from "./Brand.module.css";
import { useGlobalAudio } from "@/hooks/useGlobalAudio";
import { WorkFinder } from "./WorkFinder";

export const email = "leoyang1132@outlook.com";

export function Arrow({ angle = 0, size = 20 }: { angle?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function Sun() {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden fill="currentColor" className={s.sun}>
      <path d="M1 21a19 19 0 1 1 38 0zM1.4 24H38.6l-1.35 4H2.75zM4.7 31H35.3L32 34H8zM12 36.5H28Q20 40 12 36.5" />
    </svg>
  );
}

export function Signature() {
  return (
    <svg
      viewBox="0 0 252 148"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={s.signature}
    >
      <path
        pathLength="1"
        strokeWidth="6"
        d="M20 70C49 63 111 9 89 7C67 3 37 105 13 110C-9 116 29 84 60 92C94 101 116 122 147 112"
      />
      <path
        pathLength="1"
        strokeWidth="5.3"
        d="M80 84C104 80 136 55 116 54C99 54 77 98 106 96C120 96 143 81 151 68C150 60 135 79 144 88C157 101 188 55 166 52C151 49 153 87 202 57"
      />
      <path pathLength="1" strokeWidth="4.3" d="M40 133Q108 115 228 115Q195 116 164 124" />
    </svg>
  );
}

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Hong_Kong",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(Date.now()));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return <span className={s.clock}>Hong Kong　{time || "HKT"}</span>;
}

function Email() {
  const cn = useLanguage().language === "cn";
  const [feedback, setFeedback] = useState("");
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!feedback) return;
    const clear = setTimeout(() => setFeedback(""), 2600);
    return () => clearTimeout(clear);
  }, [feedback]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback(cn ? "邮箱已复制" : "Email copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(link.current!);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      setFeedback(cn ? "请手动复制邮箱" : "Select and copy the address");
    }
  };
  return (
    <div className={s.email}>
      <a ref={link} href={"mailto:" + email}>
        {email}
      </a>
      <button aria-label={cn ? "复制邮箱" : "Copy email"} onClick={copy}>
        <svg width="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1" />
        </svg>
      </button>
      <span role="status">{feedback}</span>
    </div>
  );
}

const links = [
  { id: "home", href: "/", cn: "首页", en: "Home" },
  { id: "profile", href: "/profile", cn: "个人履历", en: "Profile" },
  { id: "projects", href: "/projects", cn: "项目作品", en: "Projects" },
  { id: "world", href: "/other-side", ...worldName },
];

function MenuSound() {
  const { isEnabled, toggleAudio, volume, setVolume } = useGlobalAudio();
  const cn = useLanguage().language === "cn";
  return (
    <div className={s.menuSound}>
      <button type="button" aria-pressed={isEnabled} onClick={toggleAudio}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          <path d={isEnabled ? "M16 8q3 4 0 8m3-11q5 7 0 14" : "M16 9l6 6m0-6-6 6"} />
        </svg>
        {cn ? "背景音乐" : "Music"}
      </button>
      <input type="range" aria-label={cn ? "背景音量" : "Music volume"} min="0" max="1" step="0.01"
        value={volume} onChange={event => setVolume(event.currentTarget.valueAsNumber)} />
    </div>
  );
}

export function BrandHeader({
  page,
  continuous = false,
  trail,
  phoneTools,
}: {
  page: "home" | "profile" | "projects";
  continuous?: boolean;
  phoneTools?: React.ReactNode;
  trail?: { href: string; label: string; title: string; art: string };
}) {
  const { language, setLanguage } = useLanguage(),
    cn = language === "cn";
  useRouteArrival();
  useReadingPosition();
  const phone = useMobileViewport();
  const [active, select] = useState<string>(page);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  const href = (item: (typeof links)[number]) => (continuous && (item.id === "world" || item.id === "home") ? "#" + item.id : item.href);
  const [light, setLight] = useState(false);
  const threshold = trail ? 96 : 24;
  useLayoutEffect(() => {
    const paper = document.querySelector<HTMLElement>("[data-paper]");
    const nav = document.querySelector<HTMLElement>("header.site-nav");
    const chapters = continuous
      ? Array.from(document.querySelectorAll<HTMLElement>("[data-mobile-chapter]"))
      : [];
    let frame = 0;
    function update() {
      frame = 0;
      setScrolled(scrollY > threshold);
      if (paper) {
        const { top, bottom } = paper.getBoundingClientRect();
        const edge = (nav?.offsetHeight ?? 80) + 9;
        setLight(top <= edge && bottom > edge);
      }
      if (continuous)
        select(
          chapters.filter((section) => section.getBoundingClientRect().top < innerHeight * 0.34).at(-1)?.id ||
            "home",
        );
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [continuous, threshold]);
  const contact = (
    <button
      className={s.contact}
      onClick={() => {
        menu.current?.close();
        card.current?.showModal();
      }}
    >
      {cn ? "联系我" : "Get in touch"}
      <Arrow size={16} angle={-45} />
    </button>
  );
  const languages = (
    <div className={s.lang} aria-label={cn ? "语言" : "Language"}>
      {(["cn", "en"] as const).map(code => (
        <button key={code} type="button" aria-pressed={language === code} onClick={() => setLanguage(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
  const navigation = (drawer: boolean) => (
    <nav className={drawer ? s.drawerLinks : s.links} aria-label={cn ? "主导航" : "Main navigation"}>
      {links.map((item, i) => (
        <Link
          key={item.id}
          href={href(item)}
          data-page={item.id}
          prefetch={false}
          aria-current={active === item.id ? "page" : undefined}
          onClick={event => {
            menu.current?.close();
            if (phone && item.href === location.pathname && item.id === "projects") {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }}
        >
          {drawer && <small>0{i + 1}</small>}
          {!drawer && phone && item.id === "projects" ? (cn ? "作品" : "Work")
            : !drawer && phone && item.id === "profile" ? (cn ? "履历" : "Profile") : item[language]}
          {!drawer && active === item.id && <i aria-hidden className={s.marker} />}
          {drawer && <Arrow angle={-45} />}
        </Link>
      ))}
    </nav>
  );
  return (
    <>
      <header className={s.header + " site-nav"} data-light={light} data-glass={page === "home" && !scrolled}>
        <div className={s.wrap}>
          {trail && (phone || scrolled) ? (
            <Link
              className={s.trail}
              href={trail.href}
              title={trail.label}
              aria-label={phone ? trail.label : trail.title + " · " + trail.label}
              data-turn="back"
              data-return-art={trail.art}
            >
              <Arrow angle={180} size={19} />
              <span>{phone ? trail.label : trail.title}</span>
            </Link>
          ) : (
            <Link className={s.logo} href={href(links[0])} aria-label={cn ? "李阳 Leo 首页" : "Leo Li home"}>
              <Sun />
              Leo Li
            </Link>
          )}
          {phone && trail ? phoneTools : navigation(false)}
          <div className={s.navRight}>
            <WorkFinder />
            {!phone && languages}
            {contact}
            <button
              className={s.hamburger}
              onClick={() => menu.current?.showModal()}
              aria-label={cn ? "打开探索导航" : "Open explore navigation"}
            >
              <svg viewBox="0 0 26 22" width="26" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <path d="M1 6H25M7 16H25" />
              </svg>
            </button>
          </div>
        </div>
        {page !== "home" && <div className={s.progress} aria-hidden />}
      </header>
      <dialog className={s.drawer} ref={menu} aria-label={cn ? "探索目录" : "Explore index"}>
        <div className={s.menuTop}>
          <span className={s.logo}>
            <Sun />
            Leo Li
          </span>
          {phone && languages}
          <button onClick={() => menu.current?.close()} aria-label={cn ? "关闭导航" : "Close navigation"}>
            ×
          </button>
        </div>
        {navigation(true)}
        <div className={s.menuActions}>
          {contact}
          {!continuous && <MenuSound />}
        </div>
      </dialog>
      <dialog
        ref={card}
        aria-labelledby="contact-name"
        className={s.card}
        onClick={(e) => {
          if (e.target === e.currentTarget) card.current?.close();
        }}
      >
        <div>
          <div className={s.cardTop}>
            <LocalTime />
            <button aria-label={cn ? "关闭名片" : "Close contact"} onClick={() => card.current?.close()}>
              ×
            </button>
          </div>
          <div className={s.identity}>
            <Sun />
            <h2 id="contact-name">{cn ? "李阳" : "Leo Li"}</h2>
            <Signature />
          </div>
          <p>
            {cn ? "品牌策划　/　网络运营　/　影像创作" : "Brand strategy · Operations · Film & photography"}
          </p>
          <Email />
          <div className={s.cardLinks}>
            <a href={"mailto:" + email} className={s.pill}>
              {cn ? "发邮件" : "Email me"} <Arrow angle={-45} />
            </a>
            <a className={s.textLink} download="Leo-Li.vcf" href="/portfolio/leo-li.vcf">
              {cn ? "保存名片" : "Save contact"} <Arrow angle={90} size={16} />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function BrandFooter({ continuous = false }: { continuous?: boolean }) {
  const { language } = useLanguage(),
    cn = language === "cn";
  return (
    <footer className={s.footer + " site-footer"}>
      <div className={s.wrap}>
        <div className={s.closing}>
          <div>
            <LocalTime />
            <p>
              <a href={"mailto:" + email}>
                {cn ? "聊聊合作" : "Let’s talk"}
                <Arrow angle={-45} size={70} />
              </a>
            </p>
            <Email />
          </div>
          <Signature />
        </div>
        <div className={s.footerLinks}>
          <span>© {new Date().getFullYear()} Leo Li</span>
          {links.slice(1).map((item) => (
            <Link key={item.id} prefetch={false} href={continuous && (item.id === "world" || item.id === "home") ? "#" + item.id : item.href}>
              {item[language]}
            </Link>
          ))}
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
              })
            }
          >
            {cn ? "回到顶部" : "Back to top"}
            <Arrow size={15} angle={-90} />
          </button>
        </div>
      </div>
    </footer>
  );
}
