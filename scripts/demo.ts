import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parseOpenApi } from "../src/core/model";
import { buildJourneys } from "../src/core/journeys";
import { generateMock } from "../src/core/mock";
import { acceptanceMarkdown, journeyJson, mswConfig } from "../src/core/export";
const api = parseOpenApi(
  JSON.parse(await readFile("examples/task-api.openapi.json", "utf8")),
);
const journeys = buildJourneys(api);
const selected = journeys[0];
const mock = generateMock(selected.operations[0].responseSchema, api.schemas);
await mkdir("dist-release/demo", { recursive: true });
await Promise.all([
  writeFile("dist-release/demo/journey.json", journeyJson(selected)),
  writeFile("dist-release/demo/acceptance.md", acceptanceMarkdown(selected)),
  writeFile("dist-release/demo/handlers.ts", mswConfig(selected, mock)),
]);
console.log(
  `Generated ${journeys.length} journeys and exports in dist-release/demo`,
);
