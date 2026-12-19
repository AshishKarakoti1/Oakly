import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));

function run(folder, ...args) {
  console.log("\n" + folder + " > node " + args.join(" "));
  const result = spawnSync(process.execPath, args, {
    cwd: join(root, folder),
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("server", "--test");
run("client", "--test");
run("client", "node_modules/eslint/bin/eslint.js", ".");
run("client", "node_modules/vite/bin/vite.js", "build");

if (process.argv.includes("--live")) {
  // Start the local Oakly API separately. These checks use the seeded catalogue.
  process.env.VITE_API_URL = "http://localhost:5000/api/v1";
  for (const name of ["api", "storefront", "product-details", "live-shopping"]) {
    run("client", "scripts/check-" + name + ".mjs");
  }
}

console.log("\nOakly regression checks passed.");
