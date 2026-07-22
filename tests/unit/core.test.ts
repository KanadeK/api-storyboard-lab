import { describe, expect, it } from "vitest";
import task from "../../examples/task-api.openapi.json";
import { parseOpenApi } from "../../src/core/model";
import { buildJourneys } from "../../src/core/journeys";
import { generateMock } from "../../src/core/mock";
import { acceptanceMarkdown, mswConfig, redact } from "../../src/core/export";
describe("OpenAPI storyboard core", () => {
  const api = parseOpenApi(task);
  it("derives auth and CRUD journeys from real operations", () => {
    const kinds = buildJourneys(api).map((j) => j.kind);
    expect(kinds).toEqual(
      expect.arrayContaining([
        "authentication",
        "create",
        "read",
        "update",
        "delete",
      ]),
    );
  });
  it("generates seeded schema-shaped data", () => {
    const schema = api.schemas.Task;
    expect(generateMock(schema, api.schemas, 11)).toEqual(
      generateMock(schema, api.schemas, 11),
    );
    expect(generateMock(schema, api.schemas, 11)).toMatchObject({
      id: expect.any(Number),
      title: expect.any(String),
      done: expect.any(Boolean),
    });
  });
  it("flags a journey when a required schema field is removed", () => {
    const broken = structuredClone(task);
    Reflect.deleteProperty(
      broken.components.schemas.TaskInput.properties,
      "title",
    );
    const journeys = buildJourneys(parseOpenApi(broken));
    expect(
      journeys.find((j) => j.id.includes("createTask"))?.breakingChanges[0],
    ).toContain("title");
  });
  it("redacts secrets and exports usable MSW code", () => {
    const j = buildJourneys(api)[0];
    expect(redact({ token: "secret", nested: { password: "x" } })).toEqual({
      token: "[REDACTED]",
      nested: { password: "[REDACTED]" },
    });
    expect(acceptanceMarkdown(j)).toContain("Acceptance criteria");
    expect(mswConfig(j, { token: "secret" })).toContain("[REDACTED]");
  });
  it("rejects unsupported and malformed input", () => {
    expect(() =>
      parseOpenApi({ openapi: "2.0.0", info: {}, paths: {} }),
    ).toThrow();
  });
});
