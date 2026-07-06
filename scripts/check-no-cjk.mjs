import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const roots = ["src", "scripts"];
const ignoredDirectories = new Set(["node_modules", ".next", ".git"]);
const cjkPattern = /[\u3400-\u9fff\uf900-\ufaff]/u;
const violations = [];

function scanDirectory(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      if (!ignoredDirectories.has(entry)) {
        scanDirectory(path);
      }
      continue;
    }

    if (!/\.(ts|tsx|js|jsx|mjs|css|json|md)$/.test(entry)) {
      continue;
    }

    const content = readFileSync(path, "utf8");
    if (cjkPattern.test(content)) {
      violations.push(relative(process.cwd(), path));
    }
  }
}

for (const root of roots) {
  scanDirectory(join(process.cwd(), root));
}

if (violations.length > 0) {
  console.error("CJK characters are not allowed in implementation files:");
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}
