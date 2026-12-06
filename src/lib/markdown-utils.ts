import type React from "react";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

/** Wrapper classes shared by the React renderer and the server HTML renderer. */
export function markdownWrapperClass(inline?: boolean): string {
  return inline
    ? "prose prose-sm max-w-none inline-block not-prose align-middle dark:prose-invert"
    : "prose prose-sm max-w-none w-full max-w-full min-w-0 overflow-x-hidden break-words [overflow-wrap:anywhere] dark:prose-invert";
}

export function getNodeText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(getNodeText).join("");
  if (typeof node === "object" && "props" in node) {
    return getNodeText((node as { props: { children?: React.ReactNode } }).props.children);
  }
  return "";
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function parseHeadings(content: string): TocHeading[] {
  const headings: TocHeading[] = [];
  // Content can arrive with Windows (CRLF) or old-Mac (CR) endings when
  // pasted/imported. Normalise first: `$` does not match before a trailing
  // `\r`, so CRLF would otherwise hide every heading from the table of contents.
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const seen = new Map<string, number>();

  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{1,4})\s+(.+)$/);
    if (!match) continue;

    const level = match[1]!.length;
    const rawText = match[2]!.trim();
    const cleanText = rawText
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\$(.*?)\$/g, "$1")
      .trim();

    const baseSlug = slugifyHeading(cleanText) || `heading-${headings.length + 1}`;
    const count = seen.get(baseSlug) ?? 0;
    seen.set(baseSlug, count + 1);

    headings.push({
      id: count > 0 ? `${baseSlug}-${count}` : baseSlug,
      text: cleanText,
      level,
    });
  }

  return headings;
}
