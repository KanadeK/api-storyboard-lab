import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const port = "4175";
const server = spawn(
  "npx",
  ["vite", "preview", "--host", "127.0.0.1", "--port", port, "--strictPort"],
  {
    shell: process.platform === "win32",
    stdio: "ignore",
  },
);
const url = `http://127.0.0.1:${port}/`;
try {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {
      /* wait for Vite */
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 250));
    if (attempt === 39) throw new Error("Vite preview did not become ready");
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await page.goto(url);
  await page
    .getByLabel("Import OpenAPI")
    .setInputFiles(resolve("examples/task-api.openapi.json"));
  await page.getByRole("button", { name: /Create: Create task/ }).click();
  await mkdir("docs/assets", { recursive: true });
  await page.screenshot({ path: "docs/assets/storyboard.png", fullPage: true });
  await browser.close();
  console.log(
    "Captured docs/assets/storyboard.png from the running application",
  );
} finally {
  server.kill();
}
