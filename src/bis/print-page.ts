/** Ispis samo bijelog papira. Ostatak Win98 prozora ne ide na pisač. */
export function printCurrentPaper() {
  const wins = [...document.querySelectorAll("section.win")].filter((w) => {
    const el = w as HTMLElement;
    return el.style.display !== "none" && !!el.querySelector("article.paper");
  });
  wins.sort((a, b) => Number((b as HTMLElement).style.zIndex || 0) - Number((a as HTMLElement).style.zIndex || 0));
  const src = (wins[0]?.querySelector("article.paper") ?? document.querySelector("article.paper")) as HTMLElement | null;
  if (!src) {
    window.print();
    return;
  }
  let root = document.getElementById("bis-print-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "bis-print-root";
    document.body.appendChild(root);
  }
  const clone = src.cloneNode(true) as HTMLElement;
  clone.style.background = "#ffffff";
  clone.style.color = "#000000";
  clone.style.position = "static";
  clone.style.minHeight = "0";
  clone.style.height = "auto";
  clone.style.overflow = "visible";
  clone.style.width = "100%";
  clone.style.maxWidth = "100%";
  clone.style.border = "0";
  clone.style.boxShadow = "none";
  clone.style.margin = "0";
  root.replaceChildren(clone);
  const cleanup = () => {
    root?.replaceChildren();
  };
  const done = () => {
    cleanup();
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.setTimeout(() => {
    window.print();
    window.setTimeout(cleanup, 2500);
  }, 60);
}
