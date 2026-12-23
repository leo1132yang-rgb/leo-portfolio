"use client";

import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { Practice } from "./Practice";
import { Luanfeng } from "./Luanfeng";
import { Crown } from "./Crown";
import s from "./Crown.module.css";

export function Wuwang() {
  const cn = useLanguage().language === "cn";
  return (
    <Practice
      id="brand-strategy"
      title={cn ? "吾往国风首饰" : "Wuwang Jewellery"}
      intro={
        cn
          ? "我负责「鸾凤和鸣」系列策略、短片策划、剧本与拍摄创作。同时参与国博翟冠复原项目，负责纪录片策划、剧本与粗剪。"
          : "I developed the collection strategy, wrote and helped shoot its film. I also planned, scripted and rough-cut a documentary on the reconstruction of a Ming ceremonial crown."
      }
    >
      <nav className={s.entries} aria-label={cn ? "吾往项目章节" : "Wuwang chapters"}>
        <a href="#luanfeng">
          <img src="/portfolio/strategy/luanfeng/13.jpg" alt="" />
          <span>
            <small>01　{cn ? "系列策略" : "Strategy"}</small>
            {cn ? "鸾凤和鸣系列" : "Luan Feng He Ming"}
          </span>
          <Arrow angle={90} size={17} />
        </a>
        <a href="#crown">
          <img src="/portfolio/strategy/crown/side.jpg" alt="" />
          <span>
            <small>02　{cn ? "品牌纪录片" : "Documentary"}</small>
            {cn ? "国博翟冠复原" : "Zhai crown"}
          </span>
          <Arrow angle={90} size={17} />
        </a>
      </nav>
      <Luanfeng />
      <Crown />
    </Practice>
  );
}
