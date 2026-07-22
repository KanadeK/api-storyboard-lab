import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
const run = (bin: string, args: string[]) =>
  execFileSync(bin, args, { encoding: "utf8" }).trim();
if (run("git", ["status", "--porcelain"]))
  throw new Error("Worktree is not clean");
if (!existsSync("dist-release/SHA256SUMS.txt"))
  throw new Error("Package checksum missing");
if (!readFileSync("CHANGELOG.md", "utf8").includes("0.1.0"))
  throw new Error("Changelog version missing");
const author = run("git", ["log", "-1", "--format=%an <%ae> | %cn <%ce>"]);
if (!author.includes("KanadeK")) throw new Error("Unexpected commit identity");
const grep = spawnSync(
  "git",
  [
    "grep",
    "-nE",
    [
      "TO" + "DO",
      "FIX" + "ME",
      "Not" + "Implemented",
      "place" + "holder",
      "coming " + "soon",
      "lorem " + "ipsum",
    ].join("|"),
    "--",
    ":!docs/ROADMAP.md",
  ],
  { encoding: "utf8" },
);
if (grep.status !== 0 && grep.status !== 1)
  throw new Error(grep.stderr || "Unable to scan release markers");
const banned = grep.stdout;
if (banned) throw new Error(`Forbidden marker: ${banned}`);
console.log("Release checks passed");
