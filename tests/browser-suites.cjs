// A missing browser dependency must fail the release checks.
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");
const strict = process.argv.includes("--all");
try {
  const expected = require("../package.json").devDependencies["playwright-core"];
  const actual = require("playwright-core/package.json").version;
  if (actual !== expected) throw new Error("Expected playwright-core " + expected + ", found " + actual);
} catch (error) {
  console.error("Browser tests cannot run. Run npm ci, then npx playwright-core install chromium firefox webkit.");
  console.error(error.message);
  process.exit(1);
}
const suites = ["shell-compat", "consultation", "privacy", "patient-flow", "communication", "reliability", "medical-consistency", "device-layout", "desktop-interaction", "flow-audit", "compat-audit"];
for (const file of strict ? ["browser", ...suites] : suites) {
  const flags = strict && file === "compat-audit" ? ["--media"] : [];
  const result = spawnSync(process.execPath, [join(__dirname, file + ".cjs"), ...flags, "chromium", "firefox", "webkit"],
    { stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
