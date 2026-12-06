// Génère les icônes PWA à partir du monogramme « AX » du logo (Logo/SVG/Ax Track-10.svg).
// Usage : node scripts/generate-icons.mjs (sharp est fourni par Next.js).
import sharp from "sharp";


const W = 1024.59, H = 495.65;
const mark = `
  <polygon fill="#18FF13" points="495.64 0 495.64 136.19 136.16 495.64 0 495.64 0 359.48 359.44 0 495.64 0"/>
  <polygon fill="#18FF13" points="495.64 279.43 495.64 415.56 415.56 495.64 279.39 495.64 279.39 279.43 495.64 279.43"/>
  <polygon fill="#FF3400" points="888.42 495.65 528.96 136.18 528.96 .01 665.13 .01 1024.59 359.48 1024.59 495.65 888.42 495.65"/>
  <polygon fill="#FF3400" points="528.96 495.65 528.96 359.48 888.42 .01 1024.59 .01 1024.59 136.18 665.13 495.65 528.96 495.65"/>`;

/** Icône carrée : le monogramme occupe `ratio` de la largeur, centré, sur fond #1A1A1A. */
const svg = (size, ratio, radius = 0) => {
  const scale = (size * ratio) / W;
  const tx = (size - W * scale) / 2;
  const ty = (size - H * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#1A1A1A"/>
  <g transform="translate(${tx} ${ty}) scale(${scale})">${mark}</g>
</svg>`;
};

const out = [
  ["public/icons/axtrack-192x192.png", 192, 0.72],
  ["public/icons/axtrack-512x512.png", 512, 0.72],
  // Maskable : contenu dans la zone sûre (cercle de 80 %).
  ["public/icons/axtrack-maskable-192x192.png", 192, 0.56],
  ["public/icons/axtrack-maskable-512x512.png", 512, 0.56],
  ["public/icons/apple-touch-icon.png", 180, 0.66],
  ["public/favicon-32.png", 32, 0.86],
];
for (const [file, size, ratio] of out) {
  await sharp(Buffer.from(svg(size, ratio))).png({ compressionLevel: 9 }).toFile(file);
  console.log(file);
}
