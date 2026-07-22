export type JsonSchema = {
  type?: string;
  format?: string;
  enum?: unknown[];
  example?: unknown;
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  required?: string[];
  $ref?: string;
};
export type Operation = {
  id: string;
  method: string;
  path: string;
  summary: string;
  tags: string[];
  security: boolean;
  requestSchema?: JsonSchema;
  responseSchema?: JsonSchema;
};
export type ApiModel = {
  title: string;
  version: string;
  operations: Operation[];
  schemas: Record<string, JsonSchema>;
  securitySchemes: string[];
};
export type JourneyKind =
  | "authentication"
  | "create"
  | "read"
  | "update"
  | "delete";
export type JourneyStep = {
  title: string;
  kind: "screen" | "request" | "response";
  detail: string;
  operationId?: string;
};
export type Journey = {
  id: string;
  title: string;
  kind: JourneyKind;
  operations: Operation[];
  steps: JourneyStep[];
  breakingChanges: string[];
};
