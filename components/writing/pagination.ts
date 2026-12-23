export type Position = { paragraph: number; offset: number };
export const start: Position = { paragraph: 1, offset: 0 };

// Use the browser's actual Chinese line breaks. The text stays in one selectable
// article, and a paragraph can flow across any number of leaves.
export function layoutPages(article: HTMLElement, width: number, leaves: number) {
  const stride = width / leaves;
  const left = article.getBoundingClientRect().left;
  const paragraphs = Array.from(article.querySelectorAll("p[id]"));
  const column = (x: number) => Math.max(0, Math.floor((x - left + 1) / stride));
  const spans = paragraphs.map((p) => {
    const fragments = p.getClientRects();
    return {
      from: column(fragments[0].left),
      to: column(fragments[fragments.length - 1].left),
    };
  });
  const total = spans[spans.length - 1].to + 1;
  const range = document.createRange();

  function characterPage(n: number, offset: number) {
    const text = paragraphs[n].firstChild!;
    const pos = Math.min(Math.max(0, offset), (text.textContent?.length || 1) - 1);
    range.setStart(text, pos);
    range.setEnd(text, pos + 1);
    return column(range.getBoundingClientRect().left - article.getBoundingClientRect().left + left);
  }

  function locate(position: Position) {
    const i = position.paragraph - 1;
    if (!spans[i]) return 0;
    return position.offset ? characterPage(i, position.offset) : spans[i].from;
  }

  function bookmark(page: number): Position {
    const i = spans.findIndex((span) => span.to >= page);
    if (i < 0 || !page) return start;
    if (spans[i].from === page) return { paragraph: i + 1, offset: 0 };
    // The first line continues a paragraph from an earlier leaf.
    let low = 0, high = paragraphs[i].textContent!.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (characterPage(i, mid) < page) low = mid + 1;
      else high = mid;
    }
    return { paragraph: i + 1, offset: low };
  }

  return { leaves, total, stride, locate, bookmark };
}
