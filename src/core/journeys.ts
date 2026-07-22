import type { ApiModel, Journey, JourneyKind, Operation } from "./types";

const kindFor = (op: Operation): JourneyKind => {
  if (/auth|login|token|session/i.test(`${op.id} ${op.path}`))
    return "authentication";
  return (
    (
      {
        POST: "create",
        GET: "read",
        PUT: "update",
        PATCH: "update",
        DELETE: "delete",
      } as Record<string, JourneyKind>
    )[op.method] ?? "read"
  );
};
const label: Record<JourneyKind, string> = {
  authentication: "Authenticate",
  create: "Create",
  read: "Browse",
  update: "Update",
  delete: "Remove",
};

export function buildJourneys(api: ApiModel): Journey[] {
  return api.operations.map((op) => {
    const kind = kindFor(op);
    const broken = requiredMissing(op, api);
    return {
      id: `${kind}-${op.id}`,
      title: `${label[kind]}: ${op.summary}`,
      kind,
      operations: [op],
      breakingChanges: broken,
      steps: [
        {
          title: `${label[kind]} screen`,
          kind: "screen",
          detail: `Low-fidelity ${kind} interface for ${op.path}`,
          operationId: op.id,
        },
        {
          title: `${op.method} ${op.path}`,
          kind: "request",
          detail: op.requestSchema
            ? "Send schema-shaped input"
            : "Send request without JSON body",
          operationId: op.id,
        },
        {
          title: "Show response",
          kind: "response",
          detail: op.responseSchema
            ? "Render schema-shaped result"
            : "Render successful response",
          operationId: op.id,
        },
      ],
    };
  });
}

function requiredMissing(op: Operation, api: ApiModel): string[] {
  const schema = op.requestSchema?.$ref
    ? api.schemas[op.requestSchema.$ref.split("/").at(-1) ?? ""]
    : op.requestSchema;
  if (!schema?.properties || !schema.required?.length) return [];
  return schema.required
    .filter((key) => !(key in schema.properties!))
    .map(
      (key) =>
        `Required field “${key}” is missing from ${op.id}; this journey is broken.`,
    );
}
