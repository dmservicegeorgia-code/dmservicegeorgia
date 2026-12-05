// Generates lightweight studio-style SVG product renders used as placeholder
// photography during the prototype phase. Real photos uploaded through the
// admin panel replace them. Run: node scripts/gen-images.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../public/img/products/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const palettes = {
  blue: { a: '#1d6fd6', b: '#0f3f86', c: '#5aa2f0' },
  red: { a: '#d9412b', b: '#8f2416', c: '#f07a63' },
  green: { a: '#1f9d6a', b: '#0f5e3e', c: '#5ccf9e' },
  steel: { a: '#8a97a8', b: '#4b5768', c: '#c9d2dd' },
  orange: { a: '#ee8a17', b: '#a35a06', c: '#ffbf66' },
  navy: { a: '#2a4b7c', b: '#14284a', c: '#6b8fc4' },
};

const bgs = ['#eef3f9', '#f3f5f8', '#edf6f8'];

const defs = (p, bg, id) => `
<defs>
  <radialGradient id="bg${id}" cx="50%" cy="38%" r="75%">
    <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${bg}"/>
  </radialGradient>
  <linearGradient id="body${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${p.c}"/><stop offset=".45" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/>
  </linearGradient>
  <linearGradient id="bodyh${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${p.b}"/><stop offset=".35" stop-color="${p.c}"/><stop offset=".6" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/>
  </linearGradient>
  <linearGradient id="metal${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4f6f9"/><stop offset=".5" stop-color="#aeb8c5"/><stop offset="1" stop-color="#6c7888"/>
  </linearGradient>
  <linearGradient id="metalh${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6c7888"/><stop offset=".3" stop-color="#eef1f5"/><stop offset=".55" stop-color="#b3bdc9"/><stop offset="1" stop-color="#5f6b7b"/>
  </linearGradient>
  <linearGradient id="dark${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a5361"/><stop offset="1" stop-color="#1c222b"/>
  </linearGradient>
  <filter id="sh${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<rect width="800" height="800" fill="url(#bg${id})"/>`;

const shadow = (id, cx = 400, cy = 640, rx = 250, ry = 26) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0b2540" opacity=".18" filter="url(#sh${id})"/>`;

const shapes = {
  surface: (id) => `
  ${shadow(id)}
  <rect x="190" y="560" width="440" height="40" rx="8" fill="url(#dark${id})"/>
  <rect x="330" y="300" width="300" height="250" rx="34" fill="url(#body${id})"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${352 + i * 30}" y="296" width="10" height="258" rx="5" fill="#000" opacity=".12"/>`).join('')}
  <rect x="600" y="330" width="60" height="190" rx="20" fill="url(#body${id})"/>
  <rect x="640" y="360" width="30" height="130" rx="10" fill="#000" opacity=".18"/>
  <rect x="420" y="250" width="120" height="70" rx="10" fill="url(#body${id})"/>
  <rect x="436" y="262" width="88" height="44" rx="6" fill="#fff" opacity=".22"/>
  <circle cx="250" cy="425" r="120" fill="url(#body${id})"/>
  <circle cx="250" cy="425" r="92" fill="#000" opacity=".1"/>
  <circle cx="250" cy="425" r="48" fill="url(#metal${id})"/>
  <circle cx="250" cy="425" r="20" fill="#2b3440"/>
  <rect x="215" y="230" width="70" height="80" rx="8" fill="url(#metalh${id})"/>
  <rect x="200" y="222" width="100" height="22" rx="6" fill="url(#metal${id})"/>
  <rect x="150" y="390" width="40" height="70" rx="8" fill="url(#metal${id})"/>
  <rect x="300" y="380" width="40" height="90" rx="6" fill="url(#metal${id})"/>
  <rect x="345" y="320" width="270" height="18" rx="9" fill="#fff" opacity=".25"/>`,

  vertical: (id) => `
  ${shadow(id, 400, 690, 200, 22)}
  <rect x="250" y="640" width="300" height="40" rx="10" fill="url(#dark${id})"/>
  <rect x="200" y="560" width="400" height="90" rx="14" fill="url(#body${id})"/>
  <rect x="160" y="580" width="60" height="50" rx="8" fill="url(#metal${id})"/>
  <rect x="580" y="580" width="60" height="50" rx="8" fill="url(#metal${id})"/>
  <rect x="320" y="330" width="160" height="240" rx="10" fill="url(#metalh${id})"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="314" y="${350 + i * 36}" width="172" height="8" rx="4" fill="#5f6b7b" opacity=".55"/>`).join('')}
  <rect x="300" y="300" width="200" height="40" rx="8" fill="url(#body${id})"/>
  <rect x="330" y="120" width="140" height="190" rx="26" fill="url(#bodyh${id})"/>
  ${Array.from({ length: 5 }, (_, i) => `<rect x="${342 + i * 26}" y="130" width="8" height="170" rx="4" fill="#000" opacity=".14"/>`).join('')}
  <rect x="460" y="170" width="70" height="80" rx="10" fill="url(#body${id})"/>
  <rect x="350" y="96" width="100" height="34" rx="14" fill="url(#bodyh${id})"/>`,

  borehole: (id) => `
  ${shadow(id, 400, 640, 300, 20)}
  <g transform="rotate(-28 400 400)">
    <rect x="120" y="355" width="330" height="90" rx="22" fill="url(#metal${id})"/>
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${140 + i * 30}" y="352" width="6" height="96" rx="3" fill="#56616f" opacity=".45"/>`).join('')}
    <rect x="440" y="370" width="60" height="60" rx="6" fill="url(#metal${id})"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${448 + i * 7}" y="366" width="3" height="68" fill="#4b5563" opacity=".6"/>`).join('')}
    <rect x="500" y="355" width="210" height="90" rx="26" fill="url(#body${id})"/>
    <rect x="510" y="368" width="190" height="14" rx="7" fill="#fff" opacity=".3"/>
    <rect x="90" y="375" width="40" height="50" rx="8" fill="url(#body${id})"/>
    <path d="M710 400 C 760 400 770 460 740 500" stroke="#1c222b" stroke-width="12" fill="none" stroke-linecap="round"/>
  </g>`,

  motor: (id) => `
  ${shadow(id, 400, 630, 280, 20)}
  <g transform="rotate(-20 400 400)">
    <rect x="160" y="330" width="420" height="140" rx="40" fill="url(#body${id})"/>
    <rect x="180" y="350" width="380" height="22" rx="11" fill="#fff" opacity=".28"/>
    <rect x="570" y="345" width="60" height="110" rx="18" fill="url(#metal${id})"/>
    <rect x="625" y="385" width="70" height="30" rx="6" fill="url(#metal${id})"/>
    <rect x="120" y="355" width="60" height="90" rx="14" fill="url(#metal${id})"/>
    <rect x="260" y="380" width="160" height="44" rx="6" fill="#fff" opacity=".85"/>
    <rect x="272" y="392" width="90" height="6" rx="3" fill="#0b2540" opacity=".6"/>
    <rect x="272" y="406" width="120" height="6" rx="3" fill="#0b2540" opacity=".35"/>
    <path d="M140 445 C 100 500 160 540 120 600" stroke="#1c222b" stroke-width="14" fill="none" stroke-linecap="round"/>
  </g>`,

  bearing: (id) => `
  ${shadow(id, 400, 650, 230, 24)}
  <circle cx="400" cy="400" r="230" fill="url(#metal${id})"/>
  <circle cx="400" cy="400" r="205" fill="#5f6b7b" opacity=".35"/>
  <circle cx="400" cy="400" r="190" fill="url(#body${id})"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<circle cx="${(400 + Math.cos(a) * 155).toFixed(1)}" cy="${(400 + Math.sin(a) * 155).toFixed(1)}" r="26" fill="url(#metal${id})" stroke="#4b5563" stroke-width="2"/>`;
  }).join('')}
  <circle cx="400" cy="400" r="122" fill="url(#metal${id})"/>
  <circle cx="400" cy="400" r="100" fill="#5f6b7b" opacity=".3"/>
  <circle cx="400" cy="400" r="86" fill="url(#bg${id})"/>
  <path d="M250 260 A 210 210 0 0 1 520 210" stroke="#fff" stroke-width="10" fill="none" opacity=".55" stroke-linecap="round"/>`,

  float: (id) => `
  ${shadow(id, 430, 640, 180, 20)}
  <path d="M120 140 C 200 140 220 260 300 300" stroke="#1c222b" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M320 300 C 420 230 560 280 600 400 C 640 520 560 600 450 600 C 330 600 270 520 280 420 C 284 370 296 330 320 300 Z" fill="url(#body${id})"/>
  <path d="M340 330 C 410 285 500 300 540 360" stroke="#fff" stroke-width="16" fill="none" opacity=".35" stroke-linecap="round"/>
  <rect x="290" y="280" width="50" height="44" rx="10" fill="url(#dark${id})" transform="rotate(-35 315 302)"/>
  <circle cx="470" cy="470" r="30" fill="#000" opacity=".08"/>`,

  pipe: (id) => `
  ${shadow(id, 400, 640, 280, 26)}
  ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="400" cy="${420 - i * 4}" rx="${270 - i * 26}" ry="${170 - i * 16}" fill="none" stroke="url(#body${id})" stroke-width="30"/>`).join('')}
  ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="400" cy="${412 - i * 4}" rx="${270 - i * 26}" ry="${170 - i * 16}" fill="none" stroke="#fff" stroke-width="4" opacity=".25"/>`).join('')}
  <path d="M670 420 C 700 520 680 600 740 640" stroke="url(#body${id})" stroke-width="30" fill="none" stroke-linecap="round"/>`,

  panel: (id) => `
  ${shadow(id, 400, 660, 220, 22)}
  <rect x="220" y="140" width="360" height="500" rx="22" fill="url(#body${id})"/>
  <rect x="244" y="164" width="312" height="452" rx="14" fill="#fff" opacity=".12"/>
  <rect x="280" y="200" width="240" height="110" rx="10" fill="#0e1620"/>
  <rect x="296" y="218" width="120" height="30" rx="4" fill="#22cdee" opacity=".85"/>
  <rect x="296" y="262" width="190" height="12" rx="4" fill="#22cdee" opacity=".4"/>
  ${[0, 1, 2].map((i) => `<circle cx="${310 + i * 90}" cy="380" r="26" fill="${['#1faa53', '#e11d48', '#f59e0b'][i]}"/><circle cx="${310 + i * 90}" cy="372" r="10" fill="#fff" opacity=".35"/>`).join('')}
  <rect x="280" y="440" width="240" height="70" rx="10" fill="#000" opacity=".15"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${292 + i * 38}" y="452" width="26" height="46" rx="4" fill="url(#metal${id})"/>`).join('')}
  <rect x="300" y="640" width="30" height="40" fill="url(#dark${id})"/><rect x="470" y="640" width="30" height="40" fill="url(#dark${id})"/>`,

  tank: (id) => `
  ${shadow(id, 400, 670, 200, 22)}
  <rect x="270" y="590" width="40" height="70" rx="6" fill="url(#dark${id})"/>
  <rect x="490" y="590" width="40" height="70" rx="6" fill="url(#dark${id})"/>
  <rect x="250" y="150" width="300" height="460" rx="150" fill="url(#bodyh${id})"/>
  <rect x="250" y="370" width="300" height="12" fill="#000" opacity=".12"/>
  <rect x="290" y="200" width="30" height="330" rx="15" fill="#fff" opacity=".3"/>
  <rect x="370" y="110" width="60" height="50" rx="8" fill="url(#metal${id})"/>
  <circle cx="400" cy="90" r="34" fill="#fff" stroke="url(#metal${id})" stroke-width="10"/>
  <path d="M400 90 L 418 74" stroke="#e11d48" stroke-width="5" stroke-linecap="round"/>`,

  gauge: (id) => `
  ${shadow(id, 400, 650, 200, 22)}
  <rect x="370" y="560" width="60" height="80" rx="8" fill="url(#metalh${id})"/>
  ${Array.from({ length: 5 }, (_, i) => `<rect x="366" y="${574 + i * 12}" width="68" height="4" fill="#5f6b7b"/>`).join('')}
  <circle cx="400" cy="360" r="220" fill="url(#metal${id})"/>
  <circle cx="400" cy="360" r="190" fill="#fff"/>
  ${Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (0.75 + (i / 20) * 1.5);
    const r1 = i % 5 === 0 ? 140 : 158;
    return `<line x1="${(400 + Math.cos(a) * r1).toFixed(1)}" y1="${(360 + Math.sin(a) * r1).toFixed(1)}" x2="${(400 + Math.cos(a) * 172).toFixed(1)}" y2="${(360 + Math.sin(a) * 172).toFixed(1)}" stroke="#0b2540" stroke-width="${i % 5 === 0 ? 6 : 3}"/>`;
  }).join('')}
  <path d="M ${(400 + Math.cos(Math.PI * 0.3) * 172).toFixed(1)} ${(360 + Math.sin(Math.PI * 0.3) * 172).toFixed(1)} A 172 172 0 0 1 ${(400 + Math.cos(Math.PI * 0.25) * 172).toFixed(1)} ${(360 + Math.sin(Math.PI * 0.25) * 172).toFixed(1)}" stroke="#e11d48" stroke-width="10" fill="none"/>
  <line x1="400" y1="360" x2="510" y2="250" stroke="url(#body${id})" stroke-width="12" stroke-linecap="round"/>
  <circle cx="400" cy="360" r="22" fill="url(#body${id})"/>`,

  cable: (id) => `
  ${shadow(id, 400, 640, 260, 24)}
  ${Array.from({ length: 7 }, (_, i) => `<ellipse cx="400" cy="400" rx="${250 - i * 22}" ry="${200 - i * 18}" fill="none" stroke="url(#dark${id})" stroke-width="22"/>`).join('')}
  <ellipse cx="400" cy="400" rx="96" ry="76" fill="url(#body${id})"/>
  <ellipse cx="400" cy="400" rx="50" ry="40" fill="url(#bg${id})"/>
  <path d="M650 400 C 690 480 640 560 700 620" stroke="url(#dark${id})" stroke-width="22" fill="none" stroke-linecap="round"/>
  ${['#e11d48', '#1d6fd6', '#d4a017'].map((c, i) => `<path d="M700 620 l ${20 + i * 14} ${30 - i * 8}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`).join('')}`,
};

let n = 0;
const files = [];
for (const [shape, fn] of Object.entries(shapes)) {
  for (const [pname, p] of Object.entries(palettes)) {
    const id = `i${n++}`;
    const bg = bgs[n % bgs.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">${defs(p, bg, id)}${fn(id)}</svg>`;
    const name = `${shape}-${pname}.svg`;
    writeFileSync(new URL(name, OUT), svg.replace(/\n\s*/g, ''));
    files.push(name);
  }
}
console.log(`generated ${files.length} images`);
