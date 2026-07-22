import {
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
async function filesAt(dir: string): Promise<string[]> {
  const entries = await readdir(dir);
  const nested = await Promise.all(
    entries.map(async (name) => {
      const path = join(dir, name);
      return (await stat(path)).isDirectory() ? filesAt(path) : [path];
    }),
  );
  return nested.flat();
}
await rm("dist-release", { recursive: true, force: true });
await mkdir("dist-release/api-storyboard-lab-0.1.0-web", { recursive: true });
await cp("dist", "dist-release/api-storyboard-lab-0.1.0-web", {
  recursive: true,
});
const root = "dist-release/api-storyboard-lab-0.1.0-web";
const sums = await Promise.all(
  (await filesAt(root)).map(
    async (path) =>
      `${createHash("sha256")
        .update(await readFile(path))
        .digest("hex")}  ${path.replaceAll("\\", "/")}`,
  ),
);
await writeFile("dist-release/SHA256SUMS.txt", `${sums.join("\n")}\n`);
console.log("Created dist-release package and SHA256SUMS.txt");
