// Generates the SVGs in ../assets for the profile README.
//
// GitHub shows README images through <img>, so an SVG cannot load web fonts.
// Text is therefore converted to outlines here (Montserrat, Inter, JetBrains
// Mono), with every glyph defined once and reused. Each graphic is built in a
// light and a dark variant; the README picks one with <picture>.
//
// Motion rules: everything is visible without animation (the resting state),
// and prefers-reduced-motion turns all animation off.
//
// Run: npm install && npm run build

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'assets');
const SRC = path.join(HERE, 'src');

const loadFont = (pkg, file) => {
  const b = fs.readFileSync(path.join(HERE, 'node_modules', '@fontsource', pkg, 'files', file));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const FONTS = {
  m5: loadFont('montserrat', 'montserrat-latin-500-normal.woff'),
  m6: loadFont('montserrat', 'montserrat-latin-600-normal.woff'),
  m7: loadFont('montserrat', 'montserrat-latin-700-normal.woff'),
  i4: loadFont('inter', 'inter-latin-400-normal.woff'),
  i5: loadFont('inter', 'inter-latin-500-normal.woff'),
  j4: loadFont('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'),
  j5: loadFont('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff'),
};

const THEMES = {
  dark: {
    bg: '#111111', ink: '#FAFAF8', mute: '#a8a7a1', line: 'rgba(250,250,248,.16)',
    bar: 'rgba(250,250,248,.24)', dot: 'rgba(250,250,248,.3)', panel: '#171716',
    card: '#1b1b1a', ok: '#34D399', raster: 0.1, logo: 'wordmark-white.png',
  },
  light: {
    bg: '#FAFAF8', ink: '#111111', mute: '#4a4943', line: 'rgba(17,17,17,.14)',
    bar: '#d3d2cb', dot: '#d6d5cf', panel: '#ffffff',
    card: '#ffffff', ok: '#047857', raster: 0.12, logo: 'wordmark-dark.png',
  },
};
const LOGO_RATIO = 981 / 260;
const PENNA = 'cubic-bezier(.65,.05,.36,1)';

const r = (n) => String(Math.round(n * 100) / 100);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const logoData = (file) =>
  `data:image/png;base64,${fs.readFileSync(path.join(SRC, file)).toString('base64')}`;

// Rounded rectangle as a path, so pathLength and stroke drawing behave the
// same in every browser.
const rr = (x, y, w, h, q) =>
  `M${r(x + q)} ${r(y)}h${r(w - 2 * q)}a${q} ${q} 0 0 1 ${q} ${q}v${r(h - 2 * q)}a${q} ${q} 0 0 1 -${q} ${q}h-${r(w - 2 * q)}a${q} ${q} 0 0 1 -${q} -${q}v-${r(h - 2 * q)}a${q} ${q} 0 0 1 ${q} -${q}z`;

// One text setter per SVG: collects the glyph outlines it has used.
function typesetter() {
  const defs = new Map();
  function measure(key, str, size, tracking = 0) {
    const f = FONTS[key];
    const s = size / f.unitsPerEm;
    const glyphs = f.stringToGlyphs(str);
    const pos = [];
    let pen = 0;
    glyphs.forEach((g, i) => {
      pos.push(pen);
      let adv = g.advanceWidth;
      if (i < glyphs.length - 1) adv += f.getKerningValue(g, glyphs[i + 1]);
      pen += adv * s + tracking;
    });
    return { f, s, glyphs, pos, width: Math.max(0, pen - tracking) };
  }
  function text(key, str, x, y, size, { anchor = 'start', tracking = 0 } = {}) {
    const { f, s, glyphs, pos, width } = measure(key, str, size, tracking);
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    let svg = '';
    glyphs.forEach((g, i) => {
      const p = g.getPath(0, 0, f.unitsPerEm);
      if (!p.commands.length) return;
      const id = `${key}${g.index}`;
      if (!defs.has(id)) defs.set(id, p.toPathData(0));
      svg += `<use href="#${id}" transform="translate(${r(x0 + pos[i])} ${r(y)}) scale(${r(s * 1000) / 1000})"/>`;
    });
    return { svg, width, x0 };
  }
  const glyphDefs = () =>
    [...defs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
  return { text, measure, glyphDefs };
}

function wrap({ w, h, label, style, defs, body, t, panel = true }) {
  const frame = panel
    ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${t.bg}" stroke="${t.line}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${style}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${defs}</defs>
${frame}
${body}
</svg>
`;
}

// ---------------------------------------------------------------- header

const HEADLINE = ['Websites, apps and the', 'systems behind them'];
const TAGLINES = [
  'Client sites and products of our own',
  'Astro · React · TypeScript · Supabase · Kotlin',
  'Every push passes tests, guards and a secret scan',
  'Built to be fast, accessible and looked after',
];

function header(t) {
  const W = 1000, H = 340;
  const ts = typesetter();
  const logoH = 32, logoW = logoH * LOGO_RATIO;

  const head = HEADLINE.map((s, i) => ts.text('m7', s, 56, 140 + i * 41, 33));
  const headW = Math.max(...head.map((h) => h.width));
  const role = ts.text('i5', 'AlbIT AB · Stockholm and Gävleborg, Sweden', 56, 236, 16);
  const tagCycle = TAGLINES.length * 4;
  const tags = TAGLINES.map((s, i) => {
    const g = ts.text('m5', s, 56, 288, 17.5).svg;
    return `<g class="tag" style="animation-delay:${r(1.9 + i * 4)}s" opacity="${i === 0 ? 1 : 0}" fill="${t.ink}">${g}</g>`;
  }).join('');

  // The scene: a site, an app and the result, drawn the way albit.se draws
  // its own hero.
  const bx = 598, by = 54, bw = 300, bh = 186;
  const px = 866, py = 118, pw = 80, ph = 152;
  const cx = 570, cy = 228, cw = 206, ch = 48;
  const bars = [];
  let n = 0;
  const bar = (x, y, w, h, fill, rx = h / 2, base = 1.35) => {
    bars.push(`<rect class="grow" style="animation-delay:${r(base + n++ * 0.07)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r(rx)}" fill="${fill}"/>`);
  };
  [0, 1, 2, 3].forEach((i) => bar(bx + 20 + i * 30, by + 42, 22, 5, t.bar));
  bar(bx + 20, by + 68, 170, 11, t.ink, 3);
  bar(bx + 20, by + 86, 120, 11, t.ink, 3);
  bar(bx + 20, by + 110, 200, 6, t.bar);
  bar(bx + 20, by + 124, 160, 6, t.bar);
  bar(bx + 20, by + 144, 64, 22, t.ink, 11);
  const browserBars = bars.splice(0).join('');
  n = 0;
  bar(px + 29, py + 9, 22, 5, t.bar, 2.5, 2.5);
  bar(px + 12, py + 28, 48, 8, t.ink, 3, 2.5);
  bar(px + 12, py + 42, 36, 8, t.ink, 3, 2.5);
  bar(px + 12, py + 60, 56, 5, t.bar, 2.5, 2.5);
  bar(px + 12, py + 70, 44, 5, t.bar, 2.5, 2.5);
  bar(px + 12, py + 86, 56, 18, t.ink, 9, 2.5);
  const phoneBars = bars.splice(0).join('');

  const address = ts.text('i5', 'albit.se', bx + 70, by + 17.6, 10.5);
  const c1 = ts.text('m6', 'Deployed to production', cx + 38, cy + 21.5, 12.5);
  const c2 = ts.text('i4', 'main · every check passed', cx + 38, cy + 37, 11);

  const style = `
.in{animation:rise .7s ${PENNA} both}
.fade{animation:fade .6s ease both}
.draw{stroke-dasharray:1;stroke-dashoffset:0;animation:draw 1.1s ${PENNA} both}
.grow{transform-box:fill-box;transform-origin:left center;animation:grow .55s cubic-bezier(.3,0,.2,1) both}
.streak{transform-box:fill-box;transform-origin:center;animation:grow .9s ${PENNA} .9s both}
.tag{animation:tag ${tagCycle}s ${PENNA} infinite both}
.ping{transform-box:fill-box;transform-origin:center;animation:ping 1.3s ease-out 3.7s 3 both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes tag{0%{opacity:0;transform:translateY(7px)}3%{opacity:1;transform:none}22%{opacity:1;transform:none}25%{opacity:0;transform:translateY(-7px)}100%{opacity:0;transform:translateY(-7px)}}
@keyframes ping{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(3)}}`;

  const defs = `${ts.glyphDefs()}
<linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.ink}" stop-opacity="0"/><stop offset=".12" stop-color="${t.ink}"/><stop offset=".88" stop-color="${t.ink}"/><stop offset="1" stop-color="${t.ink}" stop-opacity="0"/></linearGradient>
<pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r=".9" fill="${t.ink}"/></pattern>
<linearGradient id="dm" x1="0" y1="0" x2="1" y2="0"><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#fff"/></linearGradient>
<mask id="rm"><rect width="${W}" height="${H}" fill="url(#dm)"/></mask>
<clipPath id="cp"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>`;

  const body = `<g clip-path="url(#cp)"><rect width="${W}" height="${H}" fill="url(#dots)" mask="url(#rm)" opacity="${t.raster}"/></g>
<g class="fade" style="animation-delay:.15s"><image href="${logoData(t.logo)}" x="56" y="50" width="${r(logoW)}" height="${logoH}"/></g>
<g class="in" style="animation-delay:.35s" fill="${t.ink}">${head[0].svg}</g>
<g class="in" style="animation-delay:.5s" fill="${t.ink}">${head[1].svg}</g>
<rect class="streak" x="56" y="199" width="${r(headW)}" height="2" fill="url(#st)"/>
<g class="in" style="animation-delay:1.1s" fill="${t.mute}">${role.svg}</g>
${tags}
<path class="fade" style="animation-delay:.5s" d="${rr(bx, by, bw, bh, 12)}" fill="${t.panel}"/>
<path class="draw" style="animation-delay:.5s" pathLength="1" d="${rr(bx, by, bw, bh, 12)}" fill="none" stroke="${t.ink}" stroke-width="1.25"/>
<g class="fade" style="animation-delay:1.2s">
<path d="M${bx} ${by + 28}h${bw}" stroke="${t.line}"/>
<circle cx="${bx + 16}" cy="${by + 14}" r="3.5" fill="${t.dot}"/><circle cx="${bx + 28}" cy="${by + 14}" r="3.5" fill="${t.dot}"/><circle cx="${bx + 40}" cy="${by + 14}" r="3.5" fill="${t.dot}"/>
<rect x="${bx + 58}" y="${by + 5}" width="126" height="18" rx="9" fill="${t.bg}" stroke="${t.line}"/>
<g fill="${t.mute}">${address.svg}</g>
<rect x="${bx + bw - 54}" y="${by + 38}" width="34" height="13" rx="6.5" fill="none" stroke="${t.ink}"/>
<rect x="${bx + 92}" y="${by + 144}" width="64" height="22" rx="11" fill="none" stroke="${t.ink}"/>
</g>
${browserBars}
<path class="fade" style="animation-delay:1.9s" d="${rr(px, py, pw, ph, 14)}" fill="${t.bg}"/>
<path class="draw" style="animation-delay:1.9s" pathLength="1" d="${rr(px, py, pw, ph, 14)}" fill="none" stroke="${t.ink}" stroke-width="1.25"/>
${phoneBars}
<g class="fade" style="animation-delay:2.9s"><path d="M${px} ${py + 122}h${pw}" stroke="${t.line}"/><circle cx="${px + 22}" cy="${py + 137}" r="3" fill="${t.dot}"/><circle cx="${px + 40}" cy="${py + 137}" r="3" fill="${t.ink}"/><circle cx="${px + 58}" cy="${py + 137}" r="3" fill="${t.dot}"/></g>
<g class="in" style="animation-delay:3.2s">
<path d="${rr(cx, cy, cw, ch, 12)}" fill="${t.card}" stroke="${t.ink}" stroke-width="1.25"/>
<circle class="ping" cx="${cx + 21}" cy="${cy + 24}" r="4.5" fill="none" stroke="${t.ok}" stroke-width="1.5" opacity="0"/>
<circle cx="${cx + 21}" cy="${cy + 24}" r="4.5" fill="${t.ok}"/>
<g fill="${t.ink}">${c1.svg}</g><g fill="${t.mute}">${c2.svg}</g>
</g>`;

  return wrap({
    w: W, h: H, t, style, defs, body,
    label: 'AlbIT. Websites, apps and the systems behind them. AlbIT AB, Stockholm and Gävleborg, Sweden.',
  });
}

// -------------------------------------------------------------- terminal

const TERMINAL = [
  { cmd: 'whoami' },
  { out: [['albit ab', 'ink'], [' · websites, apps and the tools behind them · sweden', 'mute']] },
  { cmd: 'ls builds/' },
  { out: [['albit.se  birdy  looplead  slagugglan.se  hundluckan.se  cress  cockpit', 'ink']] },
  { cmd: 'git push origin main' },
  { checks: ['gitleaks', 'test', 'build', 'post-build', 'copy tone', 'seo'] },
  { arrow: 'main is production' },
];

function terminal(t) {
  const W = 1000;
  const SIZE = 14.5, LH = 27, X = 40, TOP = 44;
  const CH = (FONTS.j4.charToGlyph('m').advanceWidth / FONTS.j4.unitsPerEm) * SIZE;
  const rows = TERMINAL.length + 1;
  const H = TOP + 24 + rows * LH + 12;
  const T = 30; // seconds per loop
  const ts = typesetter();
  const pct = (sec) => r((sec / T) * 100);
  const kf = [];
  let body = '';
  let clock = 0.8;
  let k = 0;
  const END = 96; // content fades out after this point in the loop

  const appear = (svg, at) => {
    const id = `o${k++}`;
    kf.push(`@keyframes ${id}{0%,${pct(at - 0.01)}%{opacity:0}${pct(at + 0.25)}%,100%{opacity:1}}`);
    return `<g style="animation:${id} ${T}s linear infinite">${svg}</g>`;
  };
  const check = (x, y) =>
    `<path d="M${r(x)} ${r(y - 4.5)}l3.2 3.2 5.6-6.4" fill="none" stroke="${t.ok}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`;

  TERMINAL.forEach((line, i) => {
    const y = TOP + 24 + i * LH + 14;
    if (line.cmd) {
      const prompt = ts.text('j5', '$', X, y, SIZE);
      const cmd = ts.text('j4', line.cmd, X + CH * 2, y, SIZE);
      const chars = line.cmd.length;
      const a = clock, b = clock + chars * 0.065;
      const cv = `c${k++}`, cr = `c${k++}`;
      const w = chars * CH;
      kf.push(`@keyframes ${cv}{0%,${pct(a)}%{transform:scaleX(1);animation-timing-function:steps(${chars},end)}${pct(b)}%,99.9%{transform:scaleX(0)}100%{transform:scaleX(1)}}`);
      kf.push(`@keyframes ${cr}{0%,${pct(a - 0.3)}%{opacity:0;transform:translateX(0)}${pct(a - 0.29)}%{opacity:1;transform:translateX(0)}${pct(a)}%{opacity:1;transform:translateX(0);animation-timing-function:steps(${chars},end)}${pct(b)}%,${pct(b + 0.3)}%{opacity:1;transform:translateX(${r(w)}px)}${pct(b + 0.31)}%,100%{opacity:0;transform:translateX(${r(w)}px)}}`);
      body += appear(`<g fill="${t.ok}">${prompt.svg}</g>`, a - 0.3);
      body += `<g fill="${t.ink}">${cmd.svg}</g>`;
      body += `<rect class="cv" style="animation:${cv} ${T}s linear infinite" x="${r(X + CH * 2 - 1)}" y="${r(y - 15)}" width="${r(w + 2)}" height="21" fill="${t.bg}"/>`;
      body += `<rect style="animation:${cr} ${T}s linear infinite" x="${r(X + CH * 2)}" y="${r(y - 13)}" width="${r(CH)}" height="17" fill="${t.ink}" opacity="0"/>`;
      clock = b + 0.45;
    } else if (line.out) {
      let x = X;
      let svg = '';
      line.out.forEach(([s, col]) => {
        const seg = ts.text('j4', s, x, y, SIZE);
        svg += `<g fill="${t[col]}">${seg.svg}</g>`;
        x += s.length * CH;
      });
      body += appear(svg, clock);
      clock += 0.9;
    } else if (line.checks) {
      let x = X;
      line.checks.forEach((s) => {
        const seg = ts.text('j4', s, x + CH * 2, y, SIZE);
        body += appear(`${check(x, y)}<g fill="${t.ink}">${seg.svg}</g>`, clock);
        x += (s.length + 5) * CH;
        clock += 0.42;
      });
      clock += 0.3;
    } else if (line.arrow) {
      const seg = ts.text('j4', line.arrow, X + CH * 3, y, SIZE);
      const arrow = `<path d="M${X} ${r(y - 5)}h14m-4.5-4 4.5 4-4.5 4" fill="none" stroke="${t.ok}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`;
      body += appear(`${arrow}<g fill="${t.ink}">${seg.svg}</g>`, clock);
      clock += 0.7;
    }
  });

  // The resting prompt with a blinking caret.
  const yEnd = TOP + 24 + TERMINAL.length * LH + 14;
  const lastPrompt = ts.text('j5', '$', X, yEnd, SIZE);
  body += appear(`<g fill="${t.ok}">${lastPrompt.svg}</g><rect class="blink" x="${r(X + CH * 2)}" y="${r(yEnd - 13)}" width="${r(CH)}" height="17" fill="${t.ink}"/>`, clock);

  const title = ts.text('j4', 'albit: ~/dev', W / 2, 27.5, 12, { anchor: 'middle' });
  const style = `
.cv{transform:scaleX(0);transform-box:fill-box;transform-origin:right center}
.blink{animation:blink 1.1s steps(1,end) infinite}
.all{animation:all ${T}s linear infinite}
@keyframes blink{0%{opacity:1}50%{opacity:0}100%{opacity:1}}
@keyframes all{0%,${END}%{opacity:1}99%,100%{opacity:0}}
${kf.join('\n')}`;

  const chrome = `<path d="M1 ${TOP}h${W - 2}" stroke="${t.line}"/>
<circle cx="28" cy="23" r="5" fill="none" stroke="${t.dot}" stroke-width="1.25"/><circle cx="46" cy="23" r="5" fill="none" stroke="${t.dot}" stroke-width="1.25"/><circle cx="64" cy="23" r="5" fill="none" stroke="${t.dot}" stroke-width="1.25"/>
<g fill="${t.mute}">${title.svg}</g>`;

  return wrap({
    w: W, h: H, t, style, defs: ts.glyphDefs(),
    body: `${chrome}\n<g class="all">${body}</g>`,
    label: 'Terminal. whoami: AlbIT AB, websites, apps and the tools behind them, Sweden. Builds: albit.se, birdy, looplead, slagugglan.se, hundluckan.se, cress, cockpit. A push to main runs gitleaks, tests, build, post-build checks, copy tone and SEO checks before it goes to production.',
  });
}

// ----------------------------------------------------------------- stack

const STACK = [
  {
    label: 'Web',
    lines: ['Astro · React · Next.js', 'TypeScript · Tailwind'],
    icon: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18',
  },
  {
    label: 'Mobile',
    lines: ['Kotlin Multiplatform', 'React Native · Expo'],
    icon: 'M9 2h6a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  },
  {
    label: 'Data',
    lines: ['Supabase · Postgres', 'RLS · Edge Functions'],
    icon: 'M4 6c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3zM4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3',
  },
  {
    label: 'Commerce',
    lines: ['Shopify · product sync', 'Feeds · conversion tracking'],
    icon: 'M6 8h12l1 12H5L6 8zM9 8V7a3 3 0 0 1 6 0v1',
  },
  {
    label: 'Quality',
    lines: ['Playwright · axe · Vitest', 'gitleaks · GitHub Actions'],
    icon: 'M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3zM9 12l2 2 4-4',
  },
];

function stack(t) {
  const W = 1000, H = 182;
  const ts = typesetter();
  const colW = (W - 48) / STACK.length;
  const T = STACK.length * 3 + 5; // each icon redraws in turn
  const kf = [];
  let body = '';
  STACK.forEach((s, i) => {
    const cx = 24 + colW * i + colW / 2;
    const a = ((1 + i * 3) / T) * 100, b = ((2.2 + i * 3) / T) * 100;
    // Drawn at rest; each icon redraws when its turn comes.
    kf.push(`@keyframes d${i}{0%,${r(a)}%{stroke-dashoffset:0}${r(a + 0.01)}%{stroke-dashoffset:1}${r(b)}%,100%{stroke-dashoffset:0}}`);
    const label = ts.text('m6', s.label, cx, 111, 16, { anchor: 'middle' });
    const l1 = ts.text('i4', s.lines[0], cx, 135, 13.5, { anchor: 'middle' });
    const l2 = ts.text('i4', s.lines[1], cx, 154, 13.5, { anchor: 'middle' });
    body += `<circle cx="${r(cx)}" cy="56" r="22" fill="${t.panel}" stroke="${t.ink}" stroke-width="1.25"/>
<path transform="translate(${r(cx - 12)} 44)" d="${s.icon}" pathLength="1" fill="none" stroke="${t.ink}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray:1;stroke-dashoffset:0;animation:d${i} ${T}s ${PENNA} infinite"/>
<g fill="${t.ink}">${label.svg}</g><g fill="${t.mute}">${l1.svg}${l2.svg}</g>\n`;
  });
  return wrap({
    w: W, h: H, t, defs: ts.glyphDefs(), body, style: `\n${kf.join('\n')}`,
    label: STACK.map((s) => `${s.label}: ${s.lines.join(', ').replace(/ · /g, ', ')}`).join('. ') + '.',
  });
}

// ------------------------------------------------------- divider, footer

function divider() {
  const W = 1000, H = 16;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
<style>.s{transform-box:fill-box;transform-origin:center;animation:g 1.2s ${PENNA} .2s both}@keyframes g{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8984" stop-opacity="0"/><stop offset=".2" stop-color="#8a8984"/><stop offset=".8" stop-color="#8a8984"/><stop offset="1" stop-color="#8a8984" stop-opacity="0"/></linearGradient></defs>
<rect class="s" x="0" y="7" width="${W}" height="2" fill="url(#l)"/>
</svg>
`;
}

function footer(t) {
  const W = 1000, H = 132;
  const ts = typesetter();
  const logoH = 24, logoW = logoH * LOGO_RATIO;
  const line = ts.text('i5', 'albit.se · Sweden', W / 2, 98, 13, { anchor: 'middle' });
  const style = `
.s{transform-box:fill-box;transform-origin:center;animation:g 1.2s ${PENNA} .3s both}
@keyframes g{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;
  const defs = `${ts.glyphDefs()}<linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.ink}" stop-opacity="0"/><stop offset=".2" stop-color="${t.ink}"/><stop offset=".8" stop-color="${t.ink}"/><stop offset="1" stop-color="${t.ink}" stop-opacity="0"/></linearGradient>`;
  const body = `<image href="${logoData(t.logo)}" x="${r(W / 2 - logoW / 2)}" y="32" width="${r(logoW)}" height="${logoH}"/>
<rect class="s" x="${W / 2 - 60}" y="71" width="120" height="2" fill="url(#st)"/>
<g fill="${t.mute}">${line.svg}</g>`;
  return wrap({ w: W, h: H, t, style, defs, body, label: 'AlbIT. albit.se, Sweden.' });
}

// ------------------------------------------------------------------ build

fs.mkdirSync(OUT, { recursive: true });
const written = [];
const write = (name, svg) => {
  fs.writeFileSync(path.join(OUT, name), svg);
  written.push(`${name} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} kB`);
};
for (const [name, t] of Object.entries(THEMES)) {
  write(`header-${name}.svg`, header(t));
  write(`terminal-${name}.svg`, terminal(t));
  write(`stack-${name}.svg`, stack(t));
  write(`footer-${name}.svg`, footer(t));
}
write('divider.svg', divider());
console.log(written.join('\n'));
