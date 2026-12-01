// WCAG 2.1 contrast check for the PillPal palette (NFR5, P3 evaluation E6c).
// Usage: node scripts/contrast-check.mjs   (exits 1 if any pair is below its target)
const hex = (h) => h.replace('#', '').match(/.{2}/g).map((x) => parseInt(x, 16) / 255);
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [name, foreground, background, minimum] – values mirror app/src/theme/index.ts
const pairs = [
  ['Body text on card', '#1C1A17', '#FFFDF8', 4.5],
  ['Body text on background', '#1C1A17', '#F4F0E8', 4.5],
  ['Muted text on card', '#5E574D', '#FFFDF8', 4.5],
  ['Muted text on background', '#5E574D', '#F4F0E8', 4.5],
  ['Muted text on sunken panel', '#5E574D', '#EDE7DC', 4.5],
  ['Primary button text', '#FFFFFF', '#1F4F4A', 4.5],
  ['Primary link on card', '#1F4F4A', '#FFFDF8', 4.5],
  ['Due card text', '#1C1A17', '#E0EBE6', 4.5],
  ['Taken badge', '#2E6B34', '#E3EFDD', 4.5],
  ['Taken button text', '#FFFFFF', '#2E6B34', 4.5],
  ['Skipped badge', '#6E4C00', '#F7ECCD', 4.5],
  ['Missed badge', '#A3322A', '#F8E2DC', 4.5],
  ['Due badge', '#1F4F4A', '#E0EBE6', 4.5],
  ['Upcoming badge', '#5E574D', '#EAE4D9', 4.5],
  ['Warning text on warning panel', '#8A3B00', '#FBEAD7', 4.5],
  ['Danger button text', '#A3322A', '#FFFDF8', 4.5],
];

let fail = 0;
console.log('Pair'.padEnd(34), 'Ratio', ' Target', ' Result');
for (const [name, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(name.padEnd(34), r.toFixed(2).padStart(5), `${min}:1`.padStart(7), ok ? '  PASS' : '  FAIL');
}
console.log(fail ? `\n${fail} pair(s) below target` : `\nAll ${pairs.length} pairs meet WCAG 2.1 AA (4.5:1).`);
process.exit(fail ? 1 : 0);
