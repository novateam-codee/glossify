// Scans public/services/<slug>.(jpg|jpeg|png|webp) and writes src/config/service-images.json,
// which maps a service slug to its image. Services without a file keep the stylised illustration.
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, extname, basename } from "node:path";

const dir = join(process.cwd(), "public", "services");
mkdirSync(dir, { recursive: true });
const map = {};
for (const f of readdirSync(dir).sort()) {
  const ext = extname(f).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp"].includes(ext)) map[basename(f, extname(f))] = `/services/${f}`;
}
writeFileSync(join(process.cwd(), "src", "config", "service-images.json"), JSON.stringify(map, null, 2) + "\n");
console.log(`${Object.keys(map).length} service image(s) linked:`, Object.keys(map).join(", ") || "none");
