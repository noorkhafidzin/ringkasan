import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { cn } from "@/lib/utils";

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
        inline ? "inline-block not-prose align-middle" : "overflow-x-auto",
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
