const TOKEN_PATTERN = /!\[((?:\\.|[^\\\]])*)\]\(upload:(\d+)\)/g;
const CONTENT_NAME = /\/api\/uploads\/([a-f0-9-]+\.(?:png|jpg|jpeg|webp))/g;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGES_PER_SUMMARY = 10;
export const ALLOWED_IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

export function escapeAlt(name: string): string {
  return name.replace(/([\[\]\\])/g, "\\$1").replace(/\s+/g, " ").trim();
}

export function altFromFileName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, "");
  return escapeAlt(base) || "gambar";
}

export function buildImageToken(index: number, fileName: string): string {
  return `![${altFromFileName(fileName)}](upload:${index})`;
}

export function imageTokenIndices(content: string): number[] {
  TOKEN_PATTERN.lastIndex = 0;
  const indices = new Set<number>();
  for (const match of content.matchAll(TOKEN_PATTERN)) {
    const index = Number(match[2]);
    if (Number.isInteger(index) && index >= 0) indices.add(index);
  }
  return [...indices].sort((a, b) => a - b);
}

export function replaceImageTokens(content: string, urls: string[]): string {
  return content.replace(TOKEN_PATTERN, (match, alt: string, rawIndex: string) => {
    const index = Number(rawIndex);
    if (!Number.isInteger(index) || index < 0 || index >= urls.length) return match;
    return `![${alt}](${urls[index]})`;
  });
}

export function hasImageToken(content: string): boolean {
  TOKEN_PATTERN.lastIndex = 0;
  return TOKEN_PATTERN.test(content);
}

export function referencedImageNames(content: string, summaryId?: string): string[] {
  CONTENT_NAME.lastIndex = 0;
  const names = new Set<string>();
  for (const match of content.matchAll(CONTENT_NAME)) {
    const name = match[1];
    if (summaryId && !name.startsWith(`${summaryId}-`)) continue;
    names.add(name);
  }
  return [...names];
}
