import fs from "node:fs";

/**
 * OpenNext 1.15 copies the Node CJS build of some auth packages, then
 * esbuild resolves the "workerd" export and cannot find the browser file.
 * Point those packages at the Node CJS entry so the Worker bundle can resolve.
 */
function patchWorkerdExport(packageJsonPath, nodeEntry) {
  if (!fs.existsSync(packageJsonPath)) return;
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
  const root = pkg.exports && pkg.exports["."];
  if (!root || typeof root !== "object") return;
  if (root.workerd === nodeEntry) return;
  root.workerd = nodeEntry;
  fs.writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

patchWorkerdExport("node_modules/jose/package.json", "./dist/node/cjs/index.js");
patchWorkerdExport("node_modules/@panva/hkdf/package.json", "./dist/node/cjs/index.js");
