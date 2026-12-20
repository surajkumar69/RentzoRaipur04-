import { execSync } from "node:child_process";

const isCloudflareBuild =
  Boolean(process.env.WORKERS_CI) ||
  Boolean(process.env.CF_PAGES) ||
  Boolean(process.env.CI) ||
  process.cwd().startsWith("/opt/buildhome");

if (isCloudflareBuild) {
  console.log("[ci-build] Cloudflare CI detected — running fresh vite build...");
  execSync("npx vite build", { stdio: "inherit" });
}
