import React from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { cn } from "@/lib/utils";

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

const sanitizeSchema = {
  ...defaultSchema,
  protocols: {
    ...defaultSchema.protocols,
    src: [...(defaultSchema.protocols?.src ?? []), "upload"],
  },
  attributes: {
    ...defaultSchema.attributes,
    // allow KaTeX spans/divs
    span: [...(defaultSchema.attributes?.span ?? []), "className"],
    div: [...(defaultSchema.attributes?.div ?? []), "className"],
    h1: [...(defaultSchema.attributes?.h1 ?? []), "id", "className"],
    h2: [...(defaultSchema.attributes?.h2 ?? []), "id", "className"],
    h3: [...(defaultSchema.attributes?.h3 ?? []), "id", "className"],
    h4: [...(defaultSchema.attributes?.h4 ?? []), "id", "className"],
    h5: [...(defaultSchema.attributes?.h5 ?? []), "id", "className"],
    h6: [...(defaultSchema.attributes?.h6 ?? []), "id", "className"],
    table: [...(defaultSchema.attributes?.table ?? []), "className"],
    pre: [...(defaultSchema.attributes?.pre ?? []), "className"],
    code: [...(defaultSchema.attributes?.code ?? []), "className"],
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "style"],
  },
};

interface MarkdownRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
  imageSrcResolver?: (src: string) => string | undefined;
}

export function MarkdownRenderer({
  content,
  className,
  inline,
  imageSrcResolver,
}: MarkdownRendererProps) {
  let imageIndex = 0;

  return (
    <div
      className={cn(
        "prose prose-sm max-w-none",
        inline
          ? "inline-block not-prose align-middle"
          : "w-full max-w-full min-w-0 overflow-x-hidden break-words [overflow-wrap:anywhere]",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeSanitize, sanitizeSchema],
          rehypeKatex,
        ]}
        urlTransform={
          imageSrcResolver
            ? (value) => (value.startsWith("upload:") ? value : defaultUrlTransform(value))
            : undefined
        }
        components={
          inline
            ? {
                p: ({ children }) => <span className="inline leading-normal">{children}</span>,
              }
            : {
                h1: ({ children, ...props }) => {
                  const id = slugifyHeading(getNodeText(children));
                  return (
                    <h1 id={id} className="scroll-mt-16" {...props}>
                      {children}
                    </h1>
                  );
                },
                h2: ({ children, ...props }) => {
                  const id = slugifyHeading(getNodeText(children));
                  return (
                    <h2 id={id} className="scroll-mt-16" {...props}>
                      {children}
                    </h2>
                  );
                },
                h3: ({ children, ...props }) => {
                  const id = slugifyHeading(getNodeText(children));
                  return (
                    <h3 id={id} className="scroll-mt-16" {...props}>
                      {children}
                    </h3>
                  );
                },
                h4: ({ children, ...props }) => {
                  const id = slugifyHeading(getNodeText(children));
                  return (
                    <h4 id={id} className="scroll-mt-16" {...props}>
                      {children}
                    </h4>
                  );
                },
                table: ({ children, ...props }) => (
                  <div className="my-4 w-full max-w-full overflow-x-auto rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200" {...props}>
                      {children}
                    </table>
                  </div>
                ),
                pre: ({ children, ...props }) => (
                  <pre
                    className="my-3 max-w-full overflow-x-auto rounded-xl p-3 text-xs leading-relaxed"
                    {...props}
                  >
                    {children}
                  </pre>
                ),
                img: (props) => {
                  const { node: _node, ...rest } = props;
                  const src = typeof rest.src === "string" ? rest.src : "";
                  const isFirst = imageIndex === 0;
                  imageIndex += 1;
                  return (
                    <img
                      {...rest}
                      src={imageSrcResolver?.(src) ?? src}
                      loading={isFirst ? "eager" : "lazy"}
                      className="block h-auto max-w-full rounded-lg border border-gray-200"
                    />
                  );
                },
              }
        }
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
