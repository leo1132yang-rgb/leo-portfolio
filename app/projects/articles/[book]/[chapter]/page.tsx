import { notFound } from "next/navigation";
import { library, manuscripts } from "@/lib/books";
import { Reader } from "@/components/writing/Reader";

type Params = { book: string; chapter: string };
type Props = { params: Promise<Params> };

export const dynamicParams = false;

export function generateStaticParams() {
  return library.flatMap((book) =>
    book.chapters.map((_, i) => ({ book: book.slug, chapter: String(i + 1) })),
  );
}

function findChapter(params: Params) {
  const book = library.find((b) => b.slug === params.book);
  const index = Number(params.chapter) - 1;
  if (!book || !book.chapters[index] || params.chapter !== String(index + 1)) notFound();
  return { book, index };
}

export async function generateMetadata({ params }: Props) {
  const { book, index } = findChapter(await params);
  return {
    title: book.chapters[index].title + "｜" + book.title + " · " + book.author,
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { book, index } = findChapter(await params);
  const { paragraphs } = manuscripts[book.slug][index];
  return (
    <Reader key={book.slug + index} book={book} index={index}>
      {paragraphs.map((paragraph, i) => <p key={i} id={"p-" + (i + 1)}>{paragraph}</p>)}
    </Reader>
  );
}
