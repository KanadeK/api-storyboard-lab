import type { Journey } from "./types";
const sensitive = /password|token|secret|api[-_]?key|authorization/i;
export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [
        key,
        sensitive.test(key) ? "[REDACTED]" : redact(child),
      ]),
    );
  return value;
}
export function journeyJson(journey: Journey): string {
  return JSON.stringify(journey, null, 2);
}
export function acceptanceMarkdown(journey: Journey): string {
  return `# ${journey.title}\n\n## Acceptance criteria\n${journey.steps.map((s, i) => `${i + 1}. **${s.title}** — ${s.detail}`).join("\n")}\n${journey.breakingChanges.length ? `\n## Breaking changes\n${journey.breakingChanges.map((x) => `- ${x}`).join("\n")}` : ""}\n`;
}
export function mswConfig(journey: Journey, response: unknown): string {
  const op = journey.operations[0];
  return `import { http, HttpResponse } from 'msw';\n\nexport const handlers = [\n  http.${op.method.toLowerCase()}('${op.path}', () => HttpResponse.json(${JSON.stringify(redact(response), null, 2)})),\n];\n`;
}
