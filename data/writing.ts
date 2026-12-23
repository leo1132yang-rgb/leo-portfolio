// Only jacket copy belongs in the portfolio and search bundles.
export const books = [
  {
    slug: "before-dinner",
    title: "吃饭以前",
    englishTitle: "Before Dinner",
    author: "李阳",
    genre: { cn: "自传小说", en: "Autobiographical novel" },
    cover: "/portfolio/writing/before-dinner.webp",
    opening: "我听见父亲在二楼喊我吃饭的时候，他已经生气了。",
    openingEn: "By the time I heard my father calling me upstairs for lunch, he was already angry.",
  },
] as const;

export const featured = books[0];
export const writingTitle = { cn: "文学写作", en: "Writing" };
export const shelf = "/projects/articles";
export const chapterPath = (slug: string, chapter: number) => shelf + "/" + slug + "/" + chapter;
export const bookmarkKey = (slug: string) => "leo-reader:" + slug;
export type Book = (typeof books)[number] & {
  length: number;
  chapters: { number: string; title: string; length: number; count: number }[];
};
