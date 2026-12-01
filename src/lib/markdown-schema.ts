import { defaultSchema } from "rehype-sanitize";

/**
 * Shared between the React renderer and the server-side HTML renderer so both
 * produce identical, equally permissive output (KaTeX spans, heading ids, ...).
 */
export const sanitizeSchema = {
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
