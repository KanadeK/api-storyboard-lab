import { z } from "zod";
import type { ApiModel, JsonSchema, Operation } from "./types";

const rawSchema: z.ZodType<JsonSchema> = z.lazy(() =>
  z.object({
    type: z.string().optional(),
    format: z.string().optional(),
    enum: z.array(z.unknown()).optional(),
    example: z.unknown().optional(),
    properties: z.record(rawSchema).optional(),
    items: rawSchema.optional(),
    required: z.array(z.string()).optional(),
    $ref: z.string().optional(),
  }),
);
const documentSchema = z.object({
  openapi: z.string().regex(/^3\./, "Only OpenAPI 3.x is supported"),
  info: z.object({ title: z.string().min(1), version: z.string().min(1) }),
  paths: z.record(z.record(z.unknown())),
  components: z
    .object({
      schemas: z.record(rawSchema).optional(),
      securitySchemes: z.record(z.unknown()).optional(),
    })
    .optional(),
});
const methods = ["get", "post", "put", "patch", "delete"] as const;

export function parseOpenApi(input: unknown): ApiModel {
  const doc = documentSchema.parse(input);
  const schemas = doc.components?.schemas ?? {};
  const operations: Operation[] = [];
  for (const [path, item] of Object.entries(doc.paths))
    for (const method of methods) {
      const raw = item[method];
      if (!raw || typeof raw !== "object") continue;
      const op = raw as Record<string, unknown>;
      const content = (
        op.requestBody as
          | { content?: Record<string, { schema?: JsonSchema }> }
          | undefined
      )?.content;
      const responses = op.responses as
        | Record<string, { content?: Record<string, { schema?: JsonSchema }> }>
        | undefined;
      const successful =
        responses &&
        Object.entries(responses).find(([status]) => /^2/.test(status))?.[1];
      const responseSchema = successful?.content?.["application/json"]?.schema;
      operations.push({
        id: String(op.operationId ?? `${method}-${path}`),
        method: method.toUpperCase(),
        path,
        summary: String(
          op.summary ?? op.operationId ?? `${method.toUpperCase()} ${path}`,
        ),
        tags: Array.isArray(op.tags) ? op.tags.map(String) : [],
        security:
          Boolean(op.security) ||
          Boolean(doc.components?.securitySchemes && !op.security),
        requestSchema: content?.["application/json"]?.schema,
        responseSchema,
      });
    }
  return {
    title: doc.info.title,
    version: doc.info.version,
    operations,
    schemas,
    securitySchemes: Object.keys(doc.components?.securitySchemes ?? {}),
  };
}

export function resolveSchema(
  schema: JsonSchema | undefined,
  schemas: Record<string, JsonSchema>,
): JsonSchema | undefined {
  if (!schema?.$ref) return schema;
  const name = schema.$ref.split("/").at(-1);
  return name ? schemas[name] : undefined;
}
