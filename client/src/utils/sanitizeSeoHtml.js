
import DOMPurify from "dompurify";

const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr",
  "div", "span", "section", "article",
  "strong", "b", "em", "i", "u", "s", "del",
  "ul", "ol", "li",
  "blockquote",
  "a",
  "figure", "figcaption",
  "img",
  "table", "thead", "tbody", "tfoot",
  "tr", "th", "td",
  "sub", "sup",
];

const ALLOWED_ATTR = [
  "href",
  "src",
  "alt",
  "title",
  "target",
  "rel",
  "loading",
  "width",
  "height",
  "style",
  "class",
  "colspan",
  "rowspan",
  "align",
];

export function sanitizeSeoHtml(html = "") {
  return DOMPurify.sanitize(String(html), {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: [
      "script",
      "iframe",
      "object",
      "embed",
      "form",
      "input",
      "button",
      "textarea",
      "video",
      "audio",
    ],
    FORBID_ATTR: [
      "onerror",
      "onload",
      "onclick",
      "onmouseover",
    ],
    ADD_ATTR: ["target"],
  });
}

// Поддержка также импорта по умолчанию
export default sanitizeSeoHtml;
