import { books, type Book } from "@/data/writing";
import dinner from "@/data/writing/before-dinner.json";

// Server pages send only the requested chapter's paragraphs to the browser.
export const manuscripts = { "before-dinner": dinner };

export const library: Book[] = books.map((book) => {
  const chapters = manuscripts[book.slug].map(({ number, title, paragraphs }) => ({
    number,
    title,
    count: paragraphs.length,
    length: paragraphs.join("").length,
  }));
  return { ...book, chapters, length: chapters.reduce((sum, chapter) => sum + chapter.length, 0) };
});
