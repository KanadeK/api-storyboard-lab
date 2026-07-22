import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

const taskSpec = resolve("examples/task-api.openapi.json");

test("imports a specification and renders operation-derived journeys", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "API Storyboard Lab" }),
  ).toBeVisible();
  await expect(page.getByText("Import OpenAPI")).toBeVisible();
  await page.getByLabel("Import OpenAPI").setInputFiles(taskSpec);
  await expect(page.getByText("6 operations · 6 journeys")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Create: Create task/ }),
  ).toBeVisible();
});

test("switches to a CRUD journey and renders its request/response story", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Import OpenAPI").setInputFiles(taskSpec);
  await page.getByRole("button", { name: /Create: Create task/ }).click();
  await expect(
    page.getByRole("heading", { name: "Create: Create task" }),
  ).toBeVisible();
  await expect(page.getByText("POST /tasks")).toBeVisible();
  await expect(page.getByText("Deterministic mock response")).toBeVisible();
});

test("exports the selected journey as JSON, acceptance criteria, and MSW handlers", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Import OpenAPI").setInputFiles(taskSpec);
  for (const [name, filename] of [
    ["Export journey JSON", "journey.json"],
    ["Export acceptance Markdown", "acceptance.md"],
    ["Export MSW config", "handlers.ts"],
  ] as const) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name }).click();
    await expect((await download).suggestedFilename()).toBe(filename);
  }
});
