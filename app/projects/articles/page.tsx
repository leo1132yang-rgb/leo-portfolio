import { WritingShelf } from "@/components/writing/WritingShelf";
import { library } from "@/lib/books";
import { featured } from "@/data/writing";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "文学写作｜李阳 Leo Li",
  featured.genre.cn + "《" + featured.title + "》。" + featured.opening,
  featured.cover,
);

export default function Page() {
  return <WritingShelf books={library} />;
}
