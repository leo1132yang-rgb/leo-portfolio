import s from "./PagedBook.module.css";

// Temporarily clip copies of the two layouts at the binding. Only the leaf in
// flight has two faces. Text, folios and the gutter travel together.
export function turnPaper(
  host: HTMLElement,
  before: HTMLElement,
  after: HTMLElement,
  forward: boolean,
  pair: boolean,
) {
  const side = forward ? "right" : "left";
  const other = forward ? "left" : "right";
  const direction = forward ? -1 : 1;
  const layer = document.createElement("div");
  layer.inert = true;
  layer.className = s.motion;
  layer.setAttribute("aria-hidden", "true");
  const hinge = document.createElement("div");
  hinge.className = s.hinge;
  hinge.style.transformOrigin = other + " center";
  if (pair) hinge.style[other] = "50%";

  function face(source: HTMLElement, half: "left" | "right", back = false) {
    const frame = document.createElement("div");
    frame.className = s.face;
    if (back) frame.style.transform = "rotateY(180deg)";
    const content = source.cloneNode(true) as HTMLElement;
    delete content.dataset.page;
    for (const el of content.querySelectorAll("[id]")) el.removeAttribute("id");
    if (pair) {
      content.style.width = "200%";
      if (half === "right") content.style.left = "-100%";
    }
    frame.append(content);
    return frame;
  }

  if (pair) {
    const fixed = face(before, other);
    fixed.style[side] = "50%";
    layer.append(fixed);
    hinge.append(face(after, other, true));
  }
  const front = face(before, side);
  const shade = document.createElement("div");
  shade.className = s.shade;
  shade.style.background = "linear-gradient(to " + side + ", #18100620, #fff9e066 35%, #2a1a1288)";
  front.append(shade);
  hinge.append(front);
  layer.append(hinge);
  host.replaceChildren(layer);

  const timing = { duration: pair ? 540 : 365, easing: "cubic-bezier(.36,.08,.21,1)", fill: "forwards" as const };
  shade.animate([{ opacity: 0 }, { opacity: 1, offset: .42 }, { opacity: 0 }], timing);
  const angle = pair ? 180 : 108;
  const flight = hinge.animate([
    { transform: "rotateY(0deg)", boxShadow: "0 0 0 transparent" },
    { transform: "rotateY(" + direction * angle * .5 + "deg) skewY(" + direction * 1.4 + "deg)",
      boxShadow: "0 10px 34px #23150547", offset: .5 },
    { transform: "rotateY(" + direction * angle + "deg)", boxShadow: "0 0 0 transparent" },
  ], timing);
  flight.onfinish = () => layer.remove();
}

// A chapter change replaces the route. Keep one detached spread just until
// the adjacent chapter has measured its first (or last) leaves.
let crossing: { path: string; before: HTMLElement; forward: boolean } | undefined;
let expiry: number | undefined;

export function leaveChapter(path: string, current: HTMLElement, forward: boolean) {
  if (!current.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.clearTimeout(expiry);
  crossing = { path, before: current.cloneNode(true) as HTMLElement, forward };
  expiry = window.setTimeout(() => { crossing = undefined; }, 2400);
}

export function enterChapter(host: HTMLElement, after: HTMLElement, pair: boolean) {
  const from = crossing;
  crossing = undefined;
  window.clearTimeout(expiry);
  if (from?.path === location.pathname && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    turnPaper(host, from.before, after, from.forward, pair);
}
