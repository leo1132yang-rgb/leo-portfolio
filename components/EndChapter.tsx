"use client";
import { photoWallImages } from "@/data/photoWall";
import { useLanguage } from "./LanguageProvider";
import { Signature } from "./brand/Brand";
import b from "./brand/Brand.module.css";
import s from "./brand/Chapters.module.css";

export function EndChapter() {
  const cn = useLanguage().language === "cn";
  return (
    <section className={s.end + " " + b.reveal}>
      <img alt="" src={photoWallImages[21].thumbnailSrc} />
      <div>
        <p className={b.eyebrow}>Epilogue</p>
        <h1>
          {cn ? (
            <>
              仍在观察，
              <br />
              还在学习，
              <br />
              也仍在路上。
            </>
          ) : (
            <>
              Still observing.
              <br />
              Still learning.
              <br />
              Still moving.
            </>
          )}
        </h1>
        <p>{cn ? "看不见的根系，决定了看得见的繁茂。" : "Invisible roots shape visible growth."}</p>
        <Signature />
      </div>
    </section>
  );
}
