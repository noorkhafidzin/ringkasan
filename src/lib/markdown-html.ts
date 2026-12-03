import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";
import { sanitizeSchema } from "./markdown-schema";
import { markdownWrapperClass } from "./markdown-utils";

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const PRE_CLASS =
  "my-3 max-w-full overflow-x-auto rounded-xl border border-gray-800 bg-gray-900 p-3 text-xs leading-relaxed text-gray-100 dark:border-gray-700 dark:bg-black/60";
const IMG_CLASS =
  "block h-auto max-w-full rounded-lg border border-gray-200 dark:border-gray-800";

const MAX_CACHE_ENTRIES = 500;
const htmlCache = new Map<string, string>();

/**
 * Bring the server-rendered HTML in line with the React renderer: same image
 * and code-block styling, and inline paragraphs become spans for option text.
 */
function rehypeParity(options: { inline?: boolean }) {
  return (tree: HastNode) => {
    if (options.inline) {
      for (const child of tree.children ?? []) {
        if (child.tagName === "p") {
          child.tagName = "span";
          child.properties = { ...child.properties, className: ["inline leading-normal"] };
        }
      }
    }

    visit(tree as never, "element", (node: HastNode) => {
      if (node.tagName === "pre") {
        node.properties = { ...node.properties, className: [PRE_CLASS] };
      }
      if (node.tagName === "img") {
        node.properties = {
          ...node.properties,
          className: [IMG_CLASS],
          loading: "lazy",
        };
      }
    });
  };
}

/**
 * Server-only: pre-render markdown to an HTML string.
 *
 * Quiz flows are interactive client components, so they used to ship the whole
 * markdown pipeline (~140 kB of JS) to the phone just to display question text.
 * Rendering once on the server keeps those pages light; the markup is sanitized
 * by rehype-sanitize before it leaves the server.
 */
export async function markdownToHtml(
  content: string,
  options?: { inline?: boolean },
): Promise<string> {
  if (!content.trim()) return "";

  const key = `${options?.inline ? "i" : "b"}:${content}`;
  const cached = htmlCache.get(key);
  if (cached !== undefined) return cached;

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeKatex)
    .use(rehypeParity, { inline: options?.inline })
    .use(rehypeStringify)
    .process(content);

  const html = `<div class="${markdownWrapperClass(options?.inline)}">${String(file)}</div>`;

  // Question text rarely changes, so repeat visits skip the parse entirely.
  if (htmlCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = htmlCache.keys().next().value;
    if (oldest !== undefined) htmlCache.delete(oldest);
  }
  htmlCache.set(key, html);

  return html;
}
