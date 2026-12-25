#!/usr/bin/env node
/**
 * Generates clean, dual-theme (dark & light) GitHub-native SVGs for Ravnoor Kaur's
 * profile README:
 *   - assets/hero-dark.svg & assets/hero-light.svg (1200x268)
 *   - assets/card-{nyaya,portfolio,webdev,dsa}-{dark,light}.svg (588x224)
 */

import fs from "node:fs";
import path from "node:path";

const THEMES = {
  dark: {
    canvas: "#0d1117",
    card: "#161b22",
    cardSubtle: "#1c2128",
    border: "#30363d",
    borderAccent: "#388bfd",
    dot: "#30363d",
    dotOp: "0.45",
    ink: "#f0f6fc",
    body: "#c9d1d9",
    muted: "#8b949e",
    accent: "#58a6ff",
    accentSoft: "#12263f",
    accentBorder: "#1f6feb",
    live: "#3fb950",
    liveBg: "#12261e",
    liveBorder: "#238636",
    barBg: "#21262d",
    easy: "#3fb950",
    med: "#d29922",
    hard: "#f85149",
    subtleLine: "#21262d",
    glow: "#1f6feb",
    glowOp: "0.10",
  },
  light: {
    canvas: "#ffffff",
    card: "#f6f8fa",
    cardSubtle: "#eff2f5",
    border: "#d0d7de",
    borderAccent: "#0969da",
    dot: "#d0d7de",
    dotOp: "0.65",
    ink: "#1f2328",
    body: "#424a53",
    muted: "#656d76",
    accent: "#0969da",
    accentSoft: "#ddf4ff",
    accentBorder: "#54aeff",
    live: "#1a7f37",
    liveBg: "#dafbe1",
    liveBorder: "#4ac26b",
    barBg: "#eaeef2",
    easy: "#1a7f37",
    med: "#9a6700",
    hard: "#cf222e",
    subtleLine: "#d8dee4",
    glow: "#0969da",
    glowOp: "0.06",
  },
};

const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const portraitPath = path.resolve("site/assets/img/ravnoor-portrait-editorial.jpg");
const portraitB64 = fs.existsSync(portraitPath)
  ? fs.readFileSync(portraitPath).toString("base64")
  : "";

function buildHero(tName) {
  const t = THEMES[tName];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 268" width="1200" height="268" role="img" aria-label="Ravnoor Kaur — Aspiring Software Developer">
  <defs>
    <pattern id="h-dots-${tName}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.1" fill="${t.dot}" fill-opacity="${t.dotOp}"/>
    </pattern>
    <radialGradient id="h-glow-${tName}" cx="82%" cy="18%" r="62%">
      <stop offset="0" stop-color="${t.glow}" stop-opacity="${t.glowOp}"/>
      <stop offset="1" stop-color="${t.card}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="h-card-${tName}">
      <rect width="1200" height="268" rx="14"/>
    </clipPath>
    <clipPath id="h-photo-${tName}">
      <rect x="960" y="28" width="188" height="212" rx="12"/>
    </clipPath>
  </defs>
  <style>
    .s { font-family: ${SANS}; }
    .m { font-family: ${MONO}; }
    .pulse { animation: hp 2.6s ease-in-out infinite; }
    @keyframes hp { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
    @media (prefers-reduced-motion: reduce) { .pulse { animation: none; } }
  </style>

  <g clip-path="url(#h-card-${tName})">
    <rect width="1200" height="268" fill="${t.card}"/>
    <rect width="1200" height="268" fill="url(#h-dots-${tName})"/>
    <rect width="1200" height="268" fill="url(#h-glow-${tName})"/>

    <!-- Status pill -->
    <g transform="translate(52 38)">
      <rect width="174" height="28" rx="14" fill="${t.liveBg}" stroke="${t.liveBorder}" stroke-opacity="0.6" stroke-width="1"/>
      <circle class="pulse" cx="15" cy="14" r="3.5" fill="${t.live}"/>
      <text class="m" x="27" y="18" font-size="11.5" font-weight="600" fill="${t.live}">Open to internships</text>
    </g>

    <!-- Primary heading -->
    <text class="s" x="50" y="114" font-size="50" font-weight="700" letter-spacing="-1.6" fill="${t.ink}">Ravnoor Kaur</text>
    <text class="s" x="52" y="146" font-size="17" font-weight="500" fill="${t.body}">Aspiring Software Developer <tspan fill="${t.muted}">·</tspan> B.Tech CSE (AI &amp; ML), LPU</text>
    <text class="s" x="52" y="175" font-size="15" fill="${t.muted}">Building grounded AI assistants and clean, fast full-stack web applications.</text>

    <!-- Clean metadata strip -->
    <line x1="52" y1="201" x2="900" y2="201" stroke="${t.subtleLine}" stroke-width="1"/>
    <text class="m" x="52" y="229" font-size="12.5" fill="${t.muted}">
      <tspan fill="${t.ink}" font-weight="600">8.44</tspan> CGPA
      <tspan dx="16" fill="${t.border}">/</tspan>
      <tspan dx="16" fill="${t.ink}" font-weight="600">2</tspan> Internships
      <tspan dx="16" fill="${t.border}">/</tspan>
      <tspan dx="16" fill="${t.ink}" font-weight="600">10</tspan> Certifications
      <tspan dx="16" fill="${t.border}">/</tspan>
      <tspan dx="16" fill="${t.accent}" font-weight="600">Punjab, India</tspan>
    </text>

    <!-- Editorial portrait -->
    ${portraitB64 ? `<g clip-path="url(#h-photo-${tName})"><image href="data:image/jpeg;base64,${portraitB64}" x="960" y="28" width="188" height="212" preserveAspectRatio="xMidYMin slice"/></g>` : `<rect x="960" y="28" width="188" height="212" rx="12" fill="${t.cardSubtle}"/>`}
    <rect x="960.5" y="28.5" width="187" height="211" rx="11.5" fill="none" stroke="${t.border}" stroke-width="1"/>
  </g>

  <rect x="0.5" y="0.5" width="1199" height="267" rx="13.5" fill="none" stroke="${t.border}" stroke-width="1"/>
</svg>
`;
}

function buildProjectCard(p, tName) {
  const t = THEMES[tName];
  const pillW = Math.round(p.badge.length * 6.9 + 24);
  const pillX = 560 - pillW;
  const barSvg = p.bar
    ? `
    <!-- Problem breakdown bar (11 Easy / 7 Medium / 1 Hard) -->
    <g transform="translate(28 148)">
      <rect width="340" height="6" rx="3" fill="${t.barBg}"/>
      <rect x="0" width="${Math.round((11 / 19) * 340)}" height="6" rx="3" fill="${t.easy}"/>
      <rect x="${Math.round((11 / 19) * 340) + 2}" width="${Math.round((7 / 19) * 340)}" height="6" rx="3" fill="${t.med}"/>
      <rect x="${Math.round((18 / 19) * 340) + 2}" width="${340 - (Math.round((18 / 19) * 340) + 2)}" height="6" rx="3" fill="${t.hard}"/>
      <text class="m" x="352" y="7" font-size="10.5" fill="${t.muted}">11E · 7M · 1H</text>
    </g>`
    : "";

  const isLive = p.badgeKind === "live";
  const badgeFill = isLive ? t.liveBg : t.accentSoft;
  const badgeStroke = isLive ? t.liveBorder : t.accentBorder;
  const badgeColor = isLive ? t.live : t.accent;
  const liveDot = isLive ? `<circle cx="${pillX + 11}" cy="31" r="3" fill="${t.live}"/>` : "";
  const badgeTextX = isLive ? pillX + pillW / 2 + 5 : pillX + pillW / 2;
  const finalPillW = isLive ? pillW + 10 : pillW;
  const finalPillX = 560 - finalPillW;
  const finalDot = isLive ? `<circle cx="${finalPillX + 12}" cy="31" r="3" fill="${t.live}"/>` : "";
  const finalTextX = isLive ? finalPillX + finalPillW / 2 + 5 : finalPillX + finalPillW / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 588 224" width="588" height="224" role="img" aria-label="${esc(p.title)}: ${esc(p.line1)} ${esc(p.line2)}">
  <defs>
    <radialGradient id="c-glow-${p.slug}-${tName}" cx="100%" cy="0%" r="65%">
      <stop offset="0" stop-color="${t.glow}" stop-opacity="${t.glowOp}"/>
      <stop offset="1" stop-color="${t.card}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="c-clip-${p.slug}-${tName}">
      <rect width="588" height="224" rx="12"/>
    </clipPath>
  </defs>
  <style>
    .s { font-family: ${SANS}; }
    .m { font-family: ${MONO}; }
  </style>

  <g clip-path="url(#c-clip-${p.slug}-${tName})">
    <rect width="588" height="224" fill="${t.card}"/>
    <rect width="588" height="224" fill="url(#c-glow-${p.slug}-${tName})"/>

    <!-- Top meta row -->
    <text class="m" x="28" y="36" font-size="11" font-weight="600" letter-spacing="1.4" fill="${t.muted}">${esc(p.index)}</text>

    <!-- Highlight pill -->
    <rect x="${finalPillX}" y="19" width="${finalPillW}" height="24" rx="12" fill="${badgeFill}" stroke="${badgeStroke}" stroke-opacity="0.55" stroke-width="1"/>
    ${finalDot}
    <text class="m" x="${finalTextX}" y="34.5" text-anchor="middle" font-size="10.5" font-weight="600" fill="${badgeColor}">${esc(p.badge)}</text>

    <!-- Title & description -->
    <text class="s" x="28" y="79" font-size="25" font-weight="700" letter-spacing="-0.6" fill="${t.ink}">${esc(p.title)}</text>
    <text class="s" x="28" y="109" font-size="14" fill="${t.body}">${esc(p.line1)}</text>
    <text class="s" x="28" y="131" font-size="14" fill="${t.body}">${esc(p.line2)}</text>
    ${barSvg}

    <!-- Divider & stack footer -->
    <line x1="28" y1="172" x2="560" y2="172" stroke="${t.subtleLine}" stroke-width="1"/>
    <text class="m" x="28" y="199" font-size="11.5" fill="${t.muted}">${esc(p.stack)}</text>
    <text class="s" x="560" y="200" text-anchor="end" font-size="15" font-weight="600" fill="${t.accent}">↗</text>
  </g>

  <rect x="0.5" y="0.5" width="587" height="223" rx="11.5" fill="none" stroke="${t.border}" stroke-width="1"/>
</svg>
`;
}

const PROJECTS = [
  {
    slug: "nyaya",
    index: "01 · AI / ML · FLAGSHIP",
    badge: "Live · 13 langs",
    badgeKind: "live",
    title: "Nyaya Sahayak",
    line1: "Grounded multilingual AI legal assistant for India's statutory",
    line2: "framework — RAG citations, bail calculator & risk scanner.",
    stack: "React · FastAPI · ChromaDB · Gemini · Groq · Docker",
    bar: false,
  },
  {
    slug: "portfolio",
    index: "02 · FRONTEND · PORTFOLIO",
    badge: "Live on Vercel",
    badgeKind: "live",
    title: "Ravnoor Portfolio",
    line1: "Personal developer portfolio showcasing projects, skills,",
    line2: "education, and verified credentials with a fast, responsive UI.",
    stack: "HTML5 · CSS3 · Vanilla JavaScript · Vercel",
    bar: false,
  },
  {
    slug: "webdev",
    index: "03 · FULL-STACK · ARCHIVE",
    badge: "18 modules",
    badgeKind: "accent",
    title: "WebDev Progress Log",
    line1: "Chronological full-stack workspace featuring Spotify Clone,",
    line2: "Simon Says, REST APIs, EJS templating, and SQL foundations.",
    stack: "HTML/CSS · JavaScript · Node.js · Express · EJS · SQL",
    bar: false,
  },
  {
    slug: "dsa",
    index: "04 · C++ · ALGORITHMS",
    badge: "19 solved",
    badgeKind: "accent",
    title: "LeetCode DSA Solutions",
    line1: "Curated C++ solutions covering arrays, linked lists, trees,",
    line2: "binary search, and histograms — auto-synced via LeetHub.",
    stack: "C++ · Data Structures · Algorithms · LeetHub",
    bar: true,
  },
];

fs.mkdirSync(path.resolve("assets"), { recursive: true });

for (const theme of ["dark", "light"]) {
  fs.writeFileSync(path.resolve(`assets/hero-${theme}.svg`), buildHero(theme), "utf8");
  for (const p of PROJECTS) {
    fs.writeFileSync(path.resolve(`assets/card-${p.slug}-${theme}.svg`), buildProjectCard(p, theme), "utf8");
  }
}

console.log("Generated 2 hero SVGs and 8 bento project card SVGs (dark + light).");
