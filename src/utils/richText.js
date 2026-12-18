
import DOMPurify from "dompurify";

// Sanitize HTML before saving or displaying it.
export function sanitizeRichText(value = "") {
  return DOMPurify.sanitize(String(value), {
    ALLOWED_TAGS: [
      "p", "br", "strong", "b", "em", "i", "u",
      "ul", "ol", "li", "h2", "h3", "h4",
      "blockquote", "a", "span", "div"
    ],
    ALLOWED_ATTR: [
      "href", "target", "rel"
    ],
  });
}

// Convert old plain-text descriptions into safe HTML.
// New HTML content is sanitized and preserved.
export function formatRichText(value = "") {
  if (!value) return "";

  const text = String(value);

  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(text);

  if (looksLikeHtml) {
    return sanitizeRichText(text);
  }

  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  return escaped
    .split(/\r?\n/)
    .map((line) => line.trim() ? `<p>${line}</p>` : "<br>")
    .join("");
}
