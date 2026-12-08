// Generates stylised before/after illustrations (placeholders) into public/gallery.
import { mkdirSync, writeFileSync } from "node:fs";

const items = [
  ["g1", "wash"], ["g2", "polish"], ["g3", "ceramic"], ["g4", "interior"], ["g5", "lamp"], ["g6", "wheel"],
  ["g7", "ceramic"], ["g8", "engine"], ["g9", "interior"], ["g10", "scratch"], ["g11", "wash"], ["g12", "lamp"],
];

const car = (body, shine) => `
  <g transform="translate(110 190)">
    <path d="M20 120 L40 70 Q60 40 110 38 L250 38 Q300 40 330 72 L380 92 Q400 100 400 120 L400 140 L20 140 Z" fill="${body}"/>
    <path d="M70 72 Q86 50 120 48 L180 48 L180 84 L62 84 Z M196 48 L250 48 Q282 52 304 78 L304 84 L196 84 Z" fill="#0d0e10" opacity=".85"/>
    ${shine}
    <circle cx="100" cy="142" r="34" fill="#0b0b0c"/><circle cx="100" cy="142" r="20" fill="#9a9a9e"/>
    <circle cx="320" cy="142" r="34" fill="#0b0b0c"/><circle cx="320" cy="142" r="20" fill="#9a9a9e"/>
  </g>`;

const dirt = `
  <g fill="#3b2f22" opacity=".75">
    <circle cx="90" cy="118" r="14"/><circle cx="150" cy="124" r="9"/><circle cx="230" cy="112" r="16"/>
    <circle cx="300" cy="122" r="11"/><circle cx="350" cy="108" r="8"/><circle cx="60" cy="100" r="7"/>
    <ellipse cx="190" cy="132" rx="46" ry="8"/>
  </g>`;
const gloss = `
  <path d="M60 78 L180 52 L196 56 L84 90 Z" fill="#fff" opacity=".45"/>
  <path d="M230 60 L300 60 L260 90 L220 90 Z" fill="#fff" opacity=".25"/>
  <g fill="#e6c36a"><path d="M360 40l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M40 52l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>`;

const extra = {
  scratch: [`<path d="M120 90 L220 70 M140 104 L260 84 M110 110 L190 96" stroke="#d8d8dc" stroke-width="2.5" opacity=".8"/>`, ""],
  lamp: [`<ellipse cx="385" cy="100" rx="16" ry="12" fill="#8c8a70"/>`, `<ellipse cx="385" cy="100" rx="16" ry="12" fill="#fff6c8"/>`],
  wheel: [`<circle cx="320" cy="142" r="20" fill="#5a4a3a"/>`, `<circle cx="320" cy="142" r="20" fill="#d9d9de"/>`],
  engine: [`<rect x="150" y="18" width="110" height="18" rx="4" fill="#4a3d2c"/>`, `<rect x="150" y="18" width="110" height="18" rx="4" fill="#2f3237"/>`],
  interior: [`<rect x="70" y="74" width="100" height="10" fill="#5b4a33" opacity=".8"/>`, `<rect x="70" y="74" width="100" height="10" fill="#c9a24a" opacity=".6"/>`],
};

const svg = (before, kind) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${before ? "#3a3a3d" : "#2a2418"}"/><stop offset="1" stop-color="#0c0c0e"/></linearGradient></defs>
  <rect width="640" height="400" fill="url(#bg)"/>
  <rect y="330" width="640" height="70" fill="#000" opacity=".35"/>
  ${car(before ? "#6c6a66" : "#1d2a3a", before ? dirt + (extra[kind]?.[0] ?? "") : gloss + (extra[kind]?.[1] ?? ""))}
</svg>`;

mkdirSync("public/gallery", { recursive: true });
for (const [id, kind] of items) {
  writeFileSync(`public/gallery/${id}-before.svg`, svg(true, kind));
  writeFileSync(`public/gallery/${id}-after.svg`, svg(false, kind));
}
console.log("done", items.length * 2);
