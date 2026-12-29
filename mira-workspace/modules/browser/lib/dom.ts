import { DEMO_PAGE_URL } from "./annotations";

const ANNOTATION_STYLE_ID = "mira-browser-annotation-styles";

export function ensureAnnotationStyles(doc: Document) {
  if (!doc.head || doc.getElementById(ANNOTATION_STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = ANNOTATION_STYLE_ID;
  style.textContent = `
    .mira-hover-target { outline: 2px solid var(--primary) !important; outline-offset: 3px !important; cursor: crosshair !important; }
    .mira-pending-target { outline: 2px dashed var(--primary) !important; outline-offset: 3px !important; }
    .mira-saved-target { outline: 2px solid var(--primary) !important; outline-offset: 2px !important; }
    .mira-locate-target { outline: 3px solid var(--warning) !important; outline-offset: 4px !important; }
    .mira-annotation-pin { position: absolute; z-index: 2147483646; display: flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; transform: translate(-6px, -6px); border: 2px solid var(--card); border-radius: 7px;
      background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-card); font: 600 10px/1 var(--font-sans);
      cursor: pointer; transition: transform 150ms ease; }
    .mira-annotation-pin:hover { transform: translate(-6px, -6px) scale(1.12); }
    .mira-annotation-pin[data-resolved="true"] { background: var(--success); }
  `;
  doc.head.appendChild(style);
}

function escapeCss(element: Element, value: string) {
  return element.ownerDocument.defaultView?.CSS.escape(value) ?? value;
}

export function getElementSelector(element: Element) {
  if (element.id) return `#${escapeCss(element, element.id)}`;
  const path: string[] = [];
  let current: Element | null = element;
  while (current && current.tagName !== "HTML" && path.length < 5) {
    if (current.id) { path.unshift(`#${escapeCss(current, current.id)}`); break; }
    let part = current.tagName.toLowerCase();
    const stableClasses = Array.from(current.classList).filter((name) => !name.startsWith("mira-")).slice(0, 2);
    if (stableClasses.length) part += `.${stableClasses.map((name) => escapeCss(current as Element, name)).join(".")}`;
    const parent: Element | null = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((child) => child.tagName === current?.tagName);
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(current) + 1})`;
    }
    path.unshift(part);
    current = parent;
  }
  return path.join(" > ");
}

export function getElementSnippet(element: Element) {
  const htmlElement = element as HTMLElement;
  const image = element as HTMLImageElement;
  const text = (htmlElement.innerText || image.alt || element.getAttribute("aria-label") || element.textContent || "未命名元素").replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 160)}…` : text;
}

export function normalizeAddress(value: string) {
  const input = value.trim();
  if (!input || input === "mira://demo") return DEMO_PAGE_URL;
  if (input.startsWith("/") || /^https?:\/\//i.test(input)) return input;
  return `https://${input}`;
}
