import type React from "react";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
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
  const lines = content.split("\n");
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
