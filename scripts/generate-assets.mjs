#!/usr/bin/env node
/**
 * Generates high-readability, dual-theme (dark & light) editorial animated SVG
 * assets for Ravnoor Kaur's GitHub profile README directly from
 * site/data/profile.json (+ live overrides from stats.json & contributions.json).
 *
 * Typography:
 *   - Display headings: Playfair Display (serif fallbacks)
 *   - Subheadings / eyebrows / labels: JetBrains Mono, IBM Plex Mono (mono fallbacks)
 *   - Body copy: clean system sans-serif
 */

import fs from "node:fs";
import path from "node:path";

const profile = JSON.parse(fs.readFileSync(path.resolve("site/data/profile.json"), "utf8"));
const stats = fs.existsSync(path.resolve("site/data/stats.json"))
  ? JSON.parse(fs.readFileSync(path.resolve("site/data/stats.json"), "utf8"))
  : null;
const contribs = fs.existsSync(path.resolve("site/data/contributions.json"))
  ? JSON.parse(fs.readFileSync(path.resolve("site/data/contributions.json"), "utf8"))
  : null;

const LC = stats?.leetcode
  ? { easy: stats.leetcode.easy, medium: stats.leetcode.medium, hard: stats.leetcode.hard }
  : profile.leetcode;
const lcTotal = LC.easy + LC.medium + LC.hard;

const CONTRIB_TOTAL = contribs?.days
  ? contribs.days.reduce((s, d) => s + (d.count || 0), 0)
  : contribs?.total ?? 0;
const CONTRIB_ACTIVE = contribs?.days
  ? contribs.days.filter((d) => (d.count || 0) > 0).length
  : 0;

const THEMES = {
  dark: {
    suffix: "",
    bg0: "#0B1020",
    bg1: "#050814",
    bgGradMid: "#161F3F",
    bgDeep: "#10162F",
    panel: "#0E1529",
    panelSoft: "#161F3F",
    violetDeep: "#4C1D95",
    violet: "#8B5CF6",
    cyan: "#22D3EE",
    cyanSoft: "#67E8F9",
    ivory: "#F8FAFC",
    muted: "#A8B6C8",
    faint: "#64748B",
    gold: "#38BDF8",
    green: "#3FB950",
    easy: "#22C55E",
    med: "#F59E0B",
    hard: "#F43F5E",
    sheenMid: "#FFFFFF",
    glowOp: ".68",
    borderOp: ".24",
    scanOp: ".022",
    photoGradeOp: ".84",
    panelFillOp: ".90",
  },
  light: {
    suffix: "-light",
    bg0: "#F8FAFC",
    bg1: "#EEF2FF",
    bgGradMid: "#E0E7FF",
    bgDeep: "#FFFFFF",
    panel: "#FFFFFF",
    panelSoft: "#E2E8F0",
    violetDeep: "#DDD6FE",
    violet: "#6D28D9",
    cyan: "#0891B2",
    cyanSoft: "#0E7490",
    ivory: "#0F172A",
    muted: "#334155",
    faint: "#94A3B8",
    gold: "#0284C7",
    green: "#15803D",
    easy: "#16A34A",
    med: "#D97706",
    hard: "#E11D48",
    sheenMid: "#0891B2",
    glowOp: ".40",
    borderOp: ".30",
    scanOp: ".02",
    photoGradeOp: ".42",
    panelFillOp: ".94",
  },
};

const LANG_COLORS = {
  Python: "#3776AB",
  "C++": "#8B5CF6",
  JavaScript: "#F59E0B",
  CSS: "#22D3EE",
  HTML: "#F43F5E",
  "Jupyter Notebook": "#F97316",
  TypeScript: "#3178C6",
  C: "#64748B",
};

const DISPLAY = `"Playfair Display", Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif`;
const MONO = `"Space Mono", "JetBrains Mono", "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`;

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const chipWidth = (text, fontSize = 13.5, padX = 15) =>
  Math.ceil(text.length * fontSize * 0.65 + padX * 2);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const OUT_DIR = path.resolve("assets");
fs.mkdirSync(OUT_DIR, { recursive: true });

const write = (base, themeName, svg) => {
  const filename = `${base}${THEMES[themeName].suffix}.svg`;
  fs.writeFileSync(path.join(OUT_DIR, filename), svg.replace(/\r\n/g, "\n"), "utf8");
};

const portraitPath = path.resolve("site/assets/img/ravnoor-portrait-editorial.jpg");
const portraitB64 = fs.existsSync(portraitPath)
  ? fs.readFileSync(portraitPath).toString("base64")
  : "";

const latestShort = stats?.github?.latestRepo?.name || "";

/* ------------------------------------------------------------------ HERO */
function buildHero(tName) {
  const C = THEMES[tName];
  const uid = `hero-${tName}`;
  const portraitBlock = portraitB64
    ? `<image href="data:image/jpeg;base64,${portraitB64}" x="845" y="78" width="248" height="316" preserveAspectRatio="xMidYMin slice"/>`
    : `<rect x="845" y="78" width="248" height="316" fill="${C.panelSoft}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" width="1200" height="500" role="img" aria-labelledby="${uid}-title ${uid}-desc">
  <title id="${uid}-title">${esc(profile.name)} — ${esc(profile.role)}.</title>
  <desc id="${uid}-desc">${esc(profile.degree)} at ${esc(profile.university)}, CGPA ${esc(profile.academics.cgpa)}. ${esc(profile.tagline)}</desc>

  <defs>
    <radialGradient id="${uid}-bg" cx="72%" cy="38%" r="80%">
      <stop offset="0" stop-color="${C.bgGradMid}"/>
      <stop offset=".55" stop-color="${C.bg0}"/>
      <stop offset="1" stop-color="${C.bg1}"/>
    </radialGradient>
    <radialGradient id="${uid}-la" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.violetDeep}" stop-opacity="${C.glowOp}"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}-lb" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity=".22"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}-name" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="480" y2="0">
      <stop offset="0" stop-color="${C.ivory}"/>
      <stop offset=".55" stop-color="${C.cyanSoft}"/>
      <stop offset="1" stop-color="${C.violet}"/>
    </linearGradient>
    <linearGradient id="${uid}-sheen" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="-40" y2="0">
      <stop offset="0" stop-color="${C.ivory}" stop-opacity="0"/>
      <stop offset=".5" stop-color="${C.sheenMid}" stop-opacity=".75"/>
      <stop offset="1" stop-color="${C.ivory}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="0 0;760 0;760 0" keyTimes="0;.35;1" dur="8s" begin="3s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${uid}-rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.violet}" stop-opacity="0"/>
      <stop offset=".2" stop-color="${C.cyan}"/>
      <stop offset=".75" stop-color="${C.violet}"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${uid}-orbit" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity=".6"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity=".1"/>
    </linearGradient>
    <pattern id="${uid}-grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${C.cyan}" stroke-opacity=".09" stroke-width="1"/>
    </pattern>
    <radialGradient id="${uid}-gfade" cx="68%" cy="45%" r="55%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="${uid}-gmask"><rect width="1200" height="500" fill="url(#${uid}-gfade)"/></mask>
    <filter id="${uid}-glow" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${uid}-arch"><path d="M845 394 V202 A124 124 0 0 1 1093 202 V394 Z"/></clipPath>
    <linearGradient id="${uid}-pgrade" x1="0" y1="0" x2="0" y2="1"><stop offset=".68" stop-color="${C.bg0}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg1}" stop-opacity="${C.photoGradeOp}"/></linearGradient>
    <linearGradient id="${uid}-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.gold}"/></linearGradient>
    <path id="${uid}-sigpath" d="M620 342 C 700 338, 750 330, 790 318 S 828 300, 845 300"/>
    <clipPath id="${uid}-clip"><rect width="1200" height="500" rx="22"/></clipPath>
  </defs>

  <style>
    .hr-disp { font-family: ${DISPLAY}; }
    .hr-mono { font-family: ${MONO}; }
    .hr-sans { font-family: ${SANS}; }
    .hr-rise { animation: hr-rise 1.2s cubic-bezier(.16,1,.3,1) both; }
    .hr-fade { animation: hr-fade 1.4s cubic-bezier(.16,1,.3,1) both; }
    .d1 { animation-delay: .12s; } .d2 { animation-delay: .28s; } .d3 { animation-delay: .5s; }
    .d4 { animation-delay: .72s; } .d5 { animation-delay: .96s; } .d6 { animation-delay: 1.2s; }
    .hr-draw { stroke-dasharray: 900; stroke-dashoffset: 900; animation: hr-draw 2s cubic-bezier(.65,0,.35,1) .75s forwards; }
    .hr-frame { stroke-dasharray: 960; stroke-dashoffset: 960; animation: hr-draw 2.1s cubic-bezier(.65,0,.35,1) .85s forwards; }
    @keyframes hr-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
    @keyframes hr-fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes hr-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .hr-rise, .hr-fade { animation: none; }
      .hr-frame, .hr-draw { animation: none; stroke-dashoffset: 0; }
      .hr-motion { display: none; }
    }
  </style>

  <g clip-path="url(#${uid}-clip)">
    <rect width="1200" height="500" fill="url(#${uid}-bg)"/>
    <ellipse cx="900" cy="145" rx="430" ry="310" fill="url(#${uid}-la)">
      <animateTransform attributeName="transform" type="translate" values="0 0; -50 24; 0 0" dur="22s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
    </ellipse>
    <ellipse cx="180" cy="465" rx="370" ry="230" fill="url(#${uid}-lb)">
      <animateTransform attributeName="transform" type="translate" values="0 0; 60 -20; 0 0" dur="28s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
    </ellipse>
    <rect width="1200" height="500" fill="url(#${uid}-grid)" mask="url(#${uid}-gmask)"/>

    <g transform="translate(969 240)" class="hr-fade d3">
      <circle r="218" fill="none" stroke="${C.violet}" stroke-opacity=".22" stroke-dasharray="1 10">
        <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="140s" repeatCount="indefinite"/>
      </circle>
      <circle r="196" fill="none" stroke="url(#${uid}-orbit)" stroke-width="1.2"/>
      <circle r="166" fill="none" stroke="${C.cyan}" stroke-opacity=".2" stroke-dasharray="2 7"/>
      <g class="hr-motion">
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="72s" repeatCount="indefinite"/>
        <circle cx="196" cy="0" r="3.8" fill="${C.cyan}" filter="url(#${uid}-glow)"/>
        <circle cx="-138" cy="-138" r="2.6" fill="${C.violet}"/>
      </g>
      <g class="hr-mono" font-size="13.5" font-weight="600" letter-spacing="1.6" fill="${C.muted}">
        <g transform="translate(-122 -162)"><circle r="3.5" fill="${C.cyan}"/><text x="10" y="5">RAG</text></g>
        <g transform="translate(152 -102)"><circle r="3.5" fill="${C.violet}"/><text x="10" y="5">API</text></g>
        <g transform="translate(152 118)"><circle r="3.5" fill="${C.cyan}"/><text x="10" y="5">DATA</text></g>
        <g transform="translate(-162 46)"><circle r="3.5" fill="${C.violet}"/><text x="-12" y="5" text-anchor="end">UI</text></g>
      </g>
    </g>

    <g class="hr-fade d2">
      <path d="M833 406 V202 A136 136 0 0 1 1105 202 V406 Z" fill="none" stroke="${C.violet}" stroke-opacity=".32"/>
      <g clip-path="url(#${uid}-arch)">
        <rect x="845" y="78" width="248" height="316" fill="${C.panelSoft}"/>
        ${portraitBlock}
        <rect x="845" y="78" width="248" height="316" fill="url(#${uid}-pgrade)"/>
      </g>
      <path class="hr-frame" d="M845 394 V202 A124 124 0 0 1 1093 202 V394 Z" fill="none" stroke="url(#${uid}-frame)" stroke-width="1.8"/>
      <path d="M826 296 v-24 h24" fill="none" stroke="${C.cyan}" stroke-opacity=".85" stroke-width="1.4"/>
      <path d="M1112 414 v-24 M1112 414 h-24" fill="none" stroke="${C.cyan}" stroke-opacity=".85" stroke-width="1.4"/>
    </g>

    <use href="#${uid}-sigpath" fill="none" stroke="${C.cyan}" stroke-opacity=".5" stroke-width="1.4"/>
    <circle class="hr-motion" r="3.5" fill="${C.ivory}" filter="url(#${uid}-glow)" opacity=".9">
      <animateMotion dur="5s" repeatCount="indefinite" begin="3.8s" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1">
        <mpath href="#${uid}-sigpath"/>
      </animateMotion>
    </circle>

    <!-- Terminal indicator pill (larger readable JetBrains Mono) -->
    <g class="hr-fade d1" transform="translate(64 52)">
      <rect width="414" height="42" rx="21" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".4"/>
      <circle cx="22" cy="21" r="4.5" fill="${C.green}">
        <animate attributeName="opacity" values="1;.35;1" dur="2.2s" repeatCount="indefinite"/>
      </circle>
      <text class="hr-mono" x="38" y="26.5" font-size="14.5" fill="${C.muted}">~/ravnoor<tspan fill="${C.cyan}"> $ </tspan><tspan fill="${C.ivory}" font-weight="600">open --to-internships</tspan></text>
      <rect x="386" y="13" width="8" height="16" fill="${C.cyanSoft}">
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/>
      </rect>
    </g>

    <!-- Subheading / Eyebrow -->
    <g class="hr-rise d2">
      <line x1="64" y1="136" x2="100" y2="136" stroke="${C.cyan}" stroke-width="1.6"/>
      <text class="hr-mono" x="114" y="142" font-size="15.5" font-weight="600" letter-spacing="2.8" fill="${C.cyan}">AI &amp; ML · FULL-STACK · DSA</text>
    </g>

    <!-- Big Playfair Display name -->
    <text class="hr-disp hr-rise d3" x="62" y="236" font-size="102" font-weight="600" letter-spacing="-2.5" fill="${C.ivory}">${esc(profile.firstName)}</text>
    <text class="hr-disp hr-rise d4" x="62" y="324" font-size="102" font-style="italic" font-weight="500" letter-spacing="-2.5" fill="url(#${uid}-name)">${esc(profile.lastName)}<tspan fill="${C.cyan}">.</tspan></text>

    <g class="hr-fade d6 hr-motion" pointer-events="none">
      <text class="hr-disp" x="62" y="236" font-size="102" font-weight="600" letter-spacing="-2.5" fill="url(#${uid}-sheen)">${esc(profile.firstName)}</text>
      <text class="hr-disp" x="62" y="324" font-size="102" font-style="italic" font-weight="500" letter-spacing="-2.5" fill="url(#${uid}-sheen)">${esc(profile.lastName)}.</text>
    </g>

    <path class="hr-draw" d="M64 348 C 230 342, 430 354, 620 342" fill="none" stroke="url(#${uid}-rule)" stroke-width="1.8"/>

    <!-- Bold readable subtitle and metadata -->
    <text class="hr-sans hr-rise d5" x="64" y="394" font-size="22" font-weight="600" fill="${C.ivory}">${esc(profile.role)} <tspan fill="${C.faint}">·</tspan> ${esc(profile.degree)}, ${esc(profile.universityShort)}</text>
    <text class="hr-sans hr-rise d6" x="64" y="428" font-size="17.5" fill="${C.muted}">${esc(profile.tagline)}</text>
    <text class="hr-mono hr-rise d6" x="64" y="464" font-size="14.5" font-weight="600" letter-spacing="1.2" fill="${C.cyanSoft}">${esc(profile.academics.cgpa)} CGPA <tspan fill="${C.faint}">·</tspan> ${profile.experience.length} INTERNSHIPS <tspan fill="${C.faint}">·</tspan> ${profile.certifications.length} CERTS <tspan fill="${C.faint}">·</tspan> ${esc(profile.location.toUpperCase())}</text>
  </g>

  <rect x=".5" y=".5" width="1199" height="499" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
</svg>
`;
}

/* ---------------------------------------------------------- SECTION TITLES */
function buildTitle(tName, id, num, label, rightTag, lead, accentWord) {
  const C = THEMES[tName];
  const uid = `${id}-${tName}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 138" width="1200" height="138" role="img" aria-label="${num} ${esc(label)}: ${esc(lead)} ${esc(accentWord)}">
  <defs>
    <linearGradient id="${uid}-line" gradientUnits="userSpaceOnUse" x1="36" y1="0" x2="1164" y2="0">
      <stop offset="0" stop-color="${C.cyan}"/><stop offset=".6" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${uid}-sheen" gradientUnits="userSpaceOnUse" x1="-300" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="${C.cyanSoft}"/><stop offset=".5" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.violet}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="0 0;1500 0;1500 0" keyTimes="0;.4;1" dur="7s" begin="1.5s" repeatCount="indefinite"/>
    </linearGradient>
    <radialGradient id="${uid}-pulse"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    .tt-disp { font-family: ${DISPLAY}; }
    .tt-mono { font-family: ${MONO}; }
    .tt-in { animation: tt-in 1s cubic-bezier(.16,1,.3,1) both; }
    .tt-d2 { animation-delay: .16s; } .tt-d3 { animation-delay: .34s; }
    .tt-draw { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: tt-draw 1.8s cubic-bezier(.65,0,.35,1) .4s forwards; }
    @keyframes tt-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes tt-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .tt-in { animation: none; } .tt-draw { animation: none; stroke-dashoffset: 0; } .tt-m { display: none; } }
  </style>
  <g class="tt-in">
    <text class="tt-mono" x="36" y="38" font-size="16" font-weight="600" letter-spacing="2.8" fill="${C.violet}"><tspan fill="${C.cyan}">${num}</tspan>   ${esc(label)}</text>
  </g>
  <g class="tt-in tt-d2">
    <text class="tt-disp" x="34" y="98" font-size="56" font-weight="600" letter-spacing="-1.2" fill="${C.ivory}">${esc(lead)} <tspan font-style="italic" font-weight="500" fill="url(#${uid}-sheen)">${esc(accentWord)}</tspan></text>
  </g>
  <g class="tt-in tt-d3">
    <text class="tt-mono" x="1164" y="38" text-anchor="end" font-size="14" font-weight="600" letter-spacing="2.2" fill="${C.muted}">${esc(rightTag)}</text>
  </g>
  <path class="tt-draw" d="M36 122 H1164" stroke="url(#${uid}-line)" stroke-width="1.4"/>
  <circle class="tt-m" cx="36" cy="122" r="7.5" fill="url(#${uid}-pulse)" opacity="0">
    <animate attributeName="cx" values="36;1164" dur="6s" begin="2.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"/>
    <animate attributeName="opacity" values="0;1;0" keyTimes="0;.15;1" dur="6s" begin="2.2s" repeatCount="indefinite"/>
  </circle>
</svg>
`;
}

/* ------------------------------------------------------------------ ABOUT */
function buildAbout(tName) {
  const C = THEMES[tName];
  const uid = `ab-${tName}`;
  const expSummary = profile.experience.map((e) => `${e.org} (${e.period})`).join(" · ");
  const lines = [
    ["$", "whoami", true],
    ["→", `${profile.name} · ${profile.role}`, false],
    ["$", "cat education.txt", true],
    ["→", `${profile.degree} · LPU (${profile.education[0].period})`, false],
    ["$", "cat experience.txt", true],
    ["→", expSummary, false],
    ["$", "ls ./shipped", true],
    ["→", "nyaya-sahayak  portfolio  webdev-log  dsa", false],
    ["$", "echo $PRINCIPLE", true],
    ["→", profile.principle, false],
  ];

  const clips = lines
    .map(([, text, isCmd], i) => {
      const delay = (0.5 + i * 0.6).toFixed(2);
      const dur = isCmd ? Math.max(0.36, text.length * 0.03).toFixed(2) : "0.48";
      const steps = isCmd ? Math.max(4, text.length) : 1;
      return `<clipPath id="${uid}-c${i}"><rect class="ab-type" x="58" y="${108 + i * 31}" width="728" height="26" style="animation-delay:${delay}s;animation-duration:${dur}s;animation-timing-function:steps(${steps})"/></clipPath>`;
    })
    .join("\n    ");

  const rows = lines
    .map(([sig, text, isCmd], i) => {
      const y = 128 + i * 31;
      return `<g clip-path="url(#${uid}-c${i})"><text x="64" y="${y}" fill="${isCmd ? C.cyan : C.violet}" font-weight="700">${sig}</text><text x="88" y="${y}" fill="${isCmd ? C.ivory : C.muted}" font-weight="${isCmd ? 600 : 400}">${esc(text)}</text></g>`;
    })
    .join("\n      ");

  const cards = [
    ["PRIMARY STACK", "Python & C++", "DSA practice · Cisco certified", "1.0s"],
    ["WHERE AI LIVES", "RAG & LLMs", "ChromaDB · Gemini · Groq · FastAPI", "1.45s"],
    ["DRAWN TO", "Full-Stack Web", "React · Node.js · Express · SQL", "1.9s"],
  ];

  const cardsSvg = cards
    .map(
      ([kicker, title, sub, delay], i) => `
  <g class="ab-card" style="animation-delay:${delay}"><g transform="translate(828 ${48 + i * 124})">
    <rect width="336" height="106" rx="16" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".28"/>
    <rect x="0" y="0" width="4" height="106" rx="2" fill="${i === 1 ? C.violet : C.cyan}"/>
    <text class="ab-mono" x="24" y="30" font-size="13.5" font-weight="600" letter-spacing="1.8" fill="${i === 1 ? C.violet : C.cyan}">${esc(kicker)}</text>
    <text class="ab-disp" x="24" y="66" font-size="33" font-weight="600" fill="${C.ivory}">${esc(title)}</text>
    <text class="ab-sans" x="24" y="92" font-size="15" fill="${C.muted}">${esc(sub)}</text>
  </g></g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 460" width="1200" height="460" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">About ${esc(profile.name)}</title>
  <desc id="${uid}-d">${esc(profile.role)} and ${esc(profile.degree)} undergraduate at ${esc(profile.university)} (${esc(profile.academics.cgpa)} CGPA, ${esc(profile.education[0].period)}).</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="80%" cy="20%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".55"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    ${clips}
  </defs>
  <style>
    .ab-disp { font-family: ${DISPLAY}; }
    .ab-mono { font-family: ${MONO}; }
    .ab-sans { font-family: ${SANS}; }
    .ab-type { transform-box: fill-box; transform-origin: left center; animation-name: ab-type; animation-fill-mode: both; }
    .ab-card { animation: ab-in 1s cubic-bezier(.16,1,.3,1) both; }
    .ab-fade { animation: ab-fade 1s ease both; }
    @keyframes ab-type { 0% { transform: scaleX(0); } 85%, 100% { transform: scaleX(1); } }
    @keyframes ab-in { from { opacity: 0; transform: translateX(22px); } to { opacity: 1; transform: none; } }
    @keyframes ab-fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .ab-type, .ab-card, .ab-fade { animation: none; } }
  </style>
  <rect width="1200" height="460" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="460" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="459" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>

  <g class="ab-fade">
    <rect x="36" y="36" width="768" height="388" rx="16" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-opacity=".3"/>
    <path d="M36 52 a16 16 0 0 1 16 -16 H788 a16 16 0 0 1 16 16 V78 H36 Z" fill="${C.panelSoft}"/>
    <line x1="36" y1="78" x2="804" y2="78" stroke="${C.cyan}" stroke-opacity=".22"/>
    <circle cx="62" cy="57" r="6" fill="${C.cyan}"/><circle cx="82" cy="57" r="6" fill="${C.violet}"/><circle cx="102" cy="57" r="6" fill="${C.faint}"/>
    <text class="ab-mono" x="420" y="62" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="1.6" fill="${C.muted}">ravnoor@portfolio: ~</text>
  </g>
  <g class="ab-mono" font-size="15.5">
      ${rows}
  </g>
  <rect x="64" y="400" width="9" height="16" fill="${C.cyanSoft}" class="ab-fade" style="animation-delay:6.8s">
    <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
  ${cardsSvg}
</svg>
`;
}

/* ------------------------------------------- RECOGNITION (3 SEPARATE CARDS) */
function buildAchievements(tName) {
  const C = THEMES[tName];
  const uid = `ach-${tName}`;

  const cards = [
    {
      x: 24,
      accent: C.violet,
      watermark: profile.experience[0].watermark,
      kicker: `${profile.experience[0].org.toUpperCase()} · ${profile.experience[0].period.toUpperCase()}`,
      title: profile.experience[0].role,
      sub: profile.experience[0].subOrg,
      bullets: profile.experience[0].bullets,
      delay: ".08s",
    },
    {
      x: 412,
      accent: C.cyan,
      watermark: profile.experience[1].watermark,
      kicker: `${profile.experience[1].org.toUpperCase()} · ${profile.experience[1].period.toUpperCase()}`,
      title: profile.experience[1].role,
      sub: profile.experience[1].subOrg,
      bullets: profile.experience[1].bullets,
      delay: ".24s",
    },
    {
      x: 800,
      accent: C.green,
      watermark: profile.hackathons[0].watermark,
      kicker: `${profile.hackathons[0].org.toUpperCase()} · ${profile.hackathons[0].date.toUpperCase()}`,
      title: profile.hackathons[0].name,
      sub: "National Hackathon",
      bullets: profile.hackathons[0].bullets,
      delay: ".40s",
    },
  ];

  const cardsSvg = cards
    .map((cd, idx) => {
      const bulletsSvg = cd.bullets
        .map(
          (b, bi) =>
            `<g transform="translate(26 ${206 + bi * 28})"><circle cx="4" cy="-5" r="3" fill="${cd.accent}"/><text class="ach-sans" x="16" y="0" font-size="15" fill="${C.muted}">${esc(b)}</text></g>`
        )
        .join("");
      return `
  <g class="ach-in" style="animation-delay:${cd.delay}"><g transform="translate(${cd.x} 24)">
    <g clip-path="url(#${uid}-c${idx})">
      <rect width="376" height="292" fill="${C.panel}"/>
      <rect width="376" height="292" fill="url(#${uid}-g${idx})"/>
      <text class="ach-disp" x="364" y="102" text-anchor="end" font-size="96" font-style="italic" font-weight="600" letter-spacing="-4" fill="${cd.accent}" fill-opacity=".16">${esc(cd.watermark)}</text>
    </g>
    <rect x=".5" y=".5" width="375" height="291" rx="17.5" fill="none" stroke="${cd.accent}" stroke-opacity=".42"/>
    <rect x="26" y="0" width="160" height="3" rx="1.5" fill="${cd.accent}"/>
    <text class="ach-mono" x="26" y="42" font-size="12" font-weight="600" letter-spacing="1.4" fill="${cd.accent}">${esc(cd.kicker)}</text>
    <text class="ach-disp" x="26" y="128" font-size="31" font-weight="600" letter-spacing="-0.6" fill="${C.ivory}">${esc(cd.title)}</text>
    <text class="ach-mono" x="26" y="158" font-size="13.5" fill="${C.cyanSoft}">${esc(cd.sub)}</text>
    <line x1="26" y1="176" x2="350" y2="176" stroke="${cd.accent}" stroke-opacity=".22"/>
    ${bulletsSvg}
  </g></g>`;
    })
    .join("");

  const scores = [
    ["UNIVERSITY", profile.academics.cgpa, `CGPA · LPU (${profile.education[0].period})`],
    ["CLASS XII", profile.academics.classXII, `CBSE · ${profile.education[1].period}`],
    ["CLASS X", profile.academics.classX, `CBSE · ${profile.education[2].period}`],
    ["LEETCODE", String(lcTotal), `${LC.easy}E · ${LC.medium}M · ${LC.hard}H (C++)`],
    ["CREDENTIALS", String(profile.certifications.length), "verified certificates"],
  ];

  const scoresSvg = scores
    .map(
      ([kicker, val, sub], i) => `
    <g transform="translate(${36 + i * 230} 348)">
      <circle cx="0" cy="0" r="4" fill="${i % 2 === 0 ? C.cyan : C.violet}"/>
      <text class="ach-mono" y="34" font-size="13.5" font-weight="600" letter-spacing="1.8" fill="${C.cyan}">${esc(kicker)}</text>
      <text class="ach-disp" y="84" font-size="46" font-weight="600" fill="${C.ivory}">${esc(val)}</text>
      <text y="112" font-size="14.5" fill="${C.muted}">${esc(sub)}</text>
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 486" width="1200" height="486" role="img" aria-labelledby="${uid}-title ${uid}-desc">
  <title id="${uid}-title">Recognition &amp; Experience</title>
  <desc id="${uid}-desc">Three separate cards: Community Dev Intern at Times of India, AI/ML Intern at Uplyx Solutions, and Code-A-Haunt 3.0 Hackathon at CodingBlocks LPU. Plus academics, LeetCode, and certifications.</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-g0" cx="90%" cy="0%" r="85%"><stop offset="0" stop-color="${C.violet}" stop-opacity=".28"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${uid}-g1" cx="90%" cy="0%" r="85%"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".26"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${uid}-g2" cx="90%" cy="0%" r="85%"><stop offset="0" stop-color="${C.green}" stop-opacity=".24"/><stop offset="1" stop-color="${C.green}" stop-opacity="0"/></radialGradient>
    <clipPath id="${uid}-c0"><rect width="376" height="292" rx="18"/></clipPath>
    <clipPath id="${uid}-c1"><rect width="376" height="292" rx="18"/></clipPath>
    <clipPath id="${uid}-c2"><rect width="376" height="292" rx="18"/></clipPath>
  </defs>
  <style>
    .ach-disp { font-family: ${DISPLAY}; }
    .ach-mono { font-family: ${MONO}; }
    .ach-sans { font-family: ${SANS}; }
    .ach-in { animation: ach-in 1s cubic-bezier(.16,1,.3,1) both; }
    .ach-draw { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: ach-draw 2.2s cubic-bezier(.65,0,.35,1) .55s forwards; }
    @keyframes ach-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes ach-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .ach-in { animation: none; } .ach-draw { animation: none; stroke-dashoffset: 0; } }
  </style>

  <rect width="1200" height="486" rx="22" fill="url(#${uid}-bg)"/>
  <rect x=".5" y=".5" width="1199" height="485" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
  ${cardsSvg}
  <path class="ach-draw" d="M24 348 H1176" stroke="${C.cyan}" stroke-opacity=".35" stroke-width="1.2"/>
  <g class="ach-in ach-sans" style="animation-delay:.52s">${scoresSvg}</g>
</svg>
`;
}

/* ------------------------------------------- ELABORATIVE PROJECT CARDS */
function projectRightVisual(slug, C, uid) {
  if (slug === "nyaya-sahayak") {
    return `<g transform="translate(838 92)">
      <rect x="-26" y="22" width="174" height="222" rx="12" fill="${C.bgDeep}" stroke="${C.violet}" stroke-opacity=".32" transform="rotate(-8 60 130)"/>
      <rect x="6" y="14" width="174" height="222" rx="12" fill="${C.panelSoft}" stroke="${C.cyan}" stroke-opacity=".35" transform="rotate(-2 92 124)"/>
      <g transform="rotate(4 146 124)">
        <rect x="52" y="8" width="174" height="224" rx="12" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".58" stroke-width="1.4"/>
        <g fill="${C.ivory}" fill-opacity=".18">
          <rect x="74" y="38" width="130" height="6" rx="3"/><rect x="74" y="58" width="106" height="6" rx="3"/>
          <rect x="74" y="98" width="130" height="6" rx="3"/><rect x="74" y="138" width="116" height="6" rx="3"/>
          <rect x="74" y="178" width="128" height="6" rx="3"/><rect x="74" y="198" width="84" height="6" rx="3"/>
        </g>
        <rect x="74" y="78" width="120" height="6" rx="3" fill="${C.cyan}" filter="url(#${uid}-glowf)"/>
        <rect x="74" y="158" width="92" height="6" rx="3" fill="${C.violet}" filter="url(#${uid}-glowf)"/>
        <rect class="pr-motion" x="54" y="10" width="170" height="44" fill="${C.cyan}" fill-opacity=".11">
          <animate attributeName="y" values="10;186;10" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
        </rect>
      </g>
      <g transform="translate(88 202)">
        <rect width="236" height="64" rx="12" fill="${C.panel}" fill-opacity=".96" stroke="${C.cyan}" stroke-opacity=".5"/>
        <text class="pr-mono" x="16" y="26" font-size="13" font-weight="600" fill="${C.ivory}">Q · BNS bail eligibility?</text>
        <text class="pr-mono" x="16" y="48" font-size="13" fill="${C.cyanSoft}">A · cited from statute</text>
      </g>
    </g>`;
  }
  if (slug === "video-portfolio") {
    return `<g transform="translate(812 96)">
      <defs>
        <linearGradient id="${uid}-vpbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1e1b4b"/>
          <stop offset="0.55" stop-color="#4c1d95"/>
          <stop offset="1" stop-color="#0e7490"/>
        </linearGradient>
      </defs>
      <rect width="346" height="252" rx="16" fill="${C.panel}" stroke="${C.violet}" stroke-opacity=".5" stroke-width="1.3"/>
      <path d="M0 16 a16 16 0 0 1 16 -16 H330 a16 16 0 0 1 16 16 V36 H0 Z" fill="${C.panelSoft}"/>
      <circle cx="20" cy="18" r="4.5" fill="${C.hard}" fill-opacity=".85"/>
      <circle cx="36" cy="18" r="4.5" fill="${C.med}" fill-opacity=".85"/>
      <circle cx="52" cy="18" r="4.5" fill="${C.easy}" fill-opacity=".85"/>
      <text class="pr-mono" x="182" y="22" text-anchor="middle" font-size="11.5" font-weight="600" fill="${C.muted}">student-video-portfolio.vercel.app</text>
      <rect x="18" y="48" width="310" height="128" rx="10" fill="url(#${uid}-vpbg)" stroke="${C.cyan}" stroke-opacity=".3"/>
      <text class="pr-disp" x="34" y="88" font-size="19" font-weight="600" fill="${C.ivory}">Ravnoor<tspan fill="${C.cyan}">.</tspan></text>
      <rect x="34" y="102" width="110" height="6" rx="3" fill="${C.ivory}" fill-opacity=".6"/>
      <rect x="34" y="116" width="84" height="5" rx="2.5" fill="${C.cyanSoft}" fill-opacity=".55"/>
      <rect x="34" y="136" width="58" height="18" rx="9" fill="${C.ivory}"/>
      <circle cx="248" cy="112" r="28" fill="#09061a" fill-opacity=".65" stroke="${C.cyan}" stroke-width="1.8" filter="url(#${uid}-glowf)"/>
      <polygon points="241,99 241,125 264,112" fill="${C.cyan}"/>
      <circle class="pr-motion" cx="248" cy="112" r="32" fill="none" stroke="${C.cyan}" stroke-opacity=".5" stroke-width="1.2">
        <animate attributeName="r" values="28;38;28" dur="3.2s" repeatCount="indefinite"/>
        <animate attributeName="stroke-opacity" values=".65;0;.65" dur="3.2s" repeatCount="indefinite"/>
      </circle>
      <g transform="translate(18 188)">
        <rect x="0" y="0" width="96" height="30" rx="7" fill="${C.panelSoft}" stroke="${C.violet}" stroke-opacity=".4"/>
        <rect x="107" y="0" width="96" height="30" rx="7" fill="${C.panelSoft}" stroke="${C.cyan}" stroke-opacity=".4"/>
        <rect x="214" y="0" width="96" height="30" rx="7" fill="${C.panelSoft}" stroke="${C.violet}" stroke-opacity=".4"/>
        <text class="pr-mono" x="48" y="19" text-anchor="middle" font-size="9.5" fill="${C.ivory}">HERO REEL</text>
        <text class="pr-mono" x="155" y="19" text-anchor="middle" font-size="9.5" fill="${C.cyanSoft}">17 PDF FLIP</text>
        <text class="pr-mono" x="262" y="19" text-anchor="middle" font-size="9.5" fill="${C.ivory}">AMBIENT MP3</text>
      </g>
      <text class="pr-mono" x="173" y="238" text-anchor="middle" font-size="11.5" font-weight="600" letter-spacing="1.4" fill="${C.muted}">LIVE · VERCEL REEL</text>
    </g>`;
  }
  if (slug === "webdev-progress") {
    return `<g transform="translate(812 96)">
      <rect width="346" height="252" rx="16" fill="${C.panel}" stroke="${C.violet}" stroke-opacity=".45" stroke-width="1.3"/>
      <line x1="30" y1="42" x2="30" y2="212" stroke="${C.cyan}" stroke-opacity=".35" stroke-width="2"/>
      <g transform="translate(30 56)"><circle r="7" fill="${C.cyan}"/><text class="pr-mono" x="22" y="5" font-size="13.5" font-weight="600" fill="${C.ivory}">01–06 · HTML, CSS &amp; Clones</text><rect x="22" y="16" width="246" height="5" rx="2.5" fill="${C.cyan}" fill-opacity=".38"/></g>
      <g transform="translate(30 122)"><circle r="7" fill="${C.violet}"/><text class="pr-mono" x="22" y="5" font-size="13.5" font-weight="600" fill="${C.ivory}">07–12 · JS &amp; Simon Says</text><rect x="22" y="16" width="208" height="5" rx="2.5" fill="${C.violet}" fill-opacity=".48"/></g>
      <g transform="translate(30 188)"><circle r="7" fill="${C.cyanSoft}"/><text class="pr-mono" x="22" y="5" font-size="13.5" font-weight="600" fill="${C.ivory}">13–18 · Express, EJS &amp; SQL</text><rect x="22" y="16" width="260" height="5" rx="2.5" fill="${C.cyanSoft}" fill-opacity=".42"/></g>
      <circle class="pr-motion" cx="30" cy="56" r="10" fill="none" stroke="${C.cyan}" stroke-opacity=".75" stroke-width="1.5">
        <animate attributeName="cy" values="56;122;188;56" dur="6s" repeatCount="indefinite"/>
      </circle>
    </g>`;
  }
  if (slug === "codecaffeine") {
    return `<g transform="translate(812 96)">
      <rect width="346" height="252" rx="16" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".42" stroke-width="1.3"/>
      <path d="M0 16 a16 16 0 0 1 16 -16 H330 a16 16 0 0 1 16 16 V40 H0 Z" fill="${C.panelSoft}"/>
      <circle cx="22" cy="20" r="5" fill="${C.hard}" fill-opacity=".85"/>
      <circle cx="40" cy="20" r="5" fill="${C.med}" fill-opacity=".85"/>
      <circle cx="58" cy="20" r="5" fill="${C.easy}" fill-opacity=".85"/>
      <text class="pr-mono" x="182" y="25" text-anchor="middle" font-size="12" font-weight="600" fill="${C.muted}">codecaffeine.py</text>
      <text class="pr-mono" x="24" y="76" font-size="13.5" fill="${C.cyan}">$ python codecaffeine.py</text>
      <text class="pr-mono" x="24" y="108" font-size="13" fill="${C.ivory}">&gt; 1. Latte        ₹180</text>
      <text class="pr-mono" x="24" y="134" font-size="13" fill="${C.ivory}">&gt; 2. Cappuccino   ₹210</text>
      <text class="pr-mono" x="24" y="160" font-size="13" fill="${C.muted}">&gt; GST (5%)        ₹19.50</text>
      <line x1="24" y1="178" x2="322" y2="178" stroke="${C.cyan}" stroke-opacity=".28"/>
      <text class="pr-mono" x="24" y="206" font-size="14" font-weight="700" fill="${C.cyanSoft}">TOTAL BILL       ₹409.50</text>
      <text class="pr-mono" x="24" y="232" font-size="12" fill="${C.green}">✓ receipt generated</text>
    </g>`;
  }
  return `<g transform="translate(818 96)">
    <rect width="340" height="252" rx="16" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".4" stroke-width="1.3"/>
    <g stroke="${C.violet}" stroke-opacity=".5" stroke-width="1.8">
      <line x1="170" y1="60" x2="106" y2="122"/><line x1="170" y1="60" x2="234" y2="122"/>
      <line x1="106" y1="122" x2="66" y2="182"/><line x1="106" y1="122" x2="144" y2="182"/>
      <line x1="234" y1="122" x2="196" y2="182"/><line x1="234" y1="122" x2="274" y2="182"/>
    </g>
    <circle cx="170" cy="60" r="16" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-width="2"/>
    <text class="pr-mono" x="170" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="${C.ivory}">O</text>
    <circle cx="106" cy="122" r="13.5" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.8"/>
    <circle cx="234" cy="122" r="13.5" fill="${C.bgDeep}" stroke="${C.med}" stroke-width="1.8"/>
    <circle cx="66" cy="182" r="11.5" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.6"/>
    <circle cx="144" cy="182" r="11.5" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.6"/>
    <circle cx="196" cy="182" r="11.5" fill="${C.bgDeep}" stroke="${C.med}" stroke-width="1.6"/>
    <circle cx="274" cy="182" r="11.5" fill="${C.bgDeep}" stroke="${C.hard}" stroke-width="1.8" filter="url(#${uid}-glowf)"/>
    <text class="pr-mono" x="170" y="226" text-anchor="middle" font-size="13" font-weight="600" letter-spacing="1.4" fill="${C.muted}">AUTO-SYNCED · LEETHUB</text>
  </g>`;
}

function buildProjectCard(p, tName) {
  const C = THEMES[tName];
  const uid = `${p.id}-${tName}`;
  const metrics = p.useLeetCodeBar
    ? [
        [String(lcTotal), "total solved"],
        [String(LC.easy), "Easy problems"],
        [String(LC.medium + LC.hard), "Medium & Hard"],
      ]
    : p.metrics;

  const metricsY = p.useLeetCodeBar ? 298 : 316;
  const metricsSvg = metrics
    .map(
      ([val, label], i) =>
        `<g transform="translate(${52 + i * 238} ${metricsY})"><text class="pr-disp" font-size="42" font-weight="600" fill="${C.ivory}">${esc(val)}</text><text class="pr-sans" y="26" font-size="14.5" fill="${C.muted}">${esc(label)}</text></g>`
    )
    .join("\n    ");

  let barSvg = "";
  if (p.useLeetCodeBar) {
    const bar = [
      { count: LC.easy, short: "E", color: C.easy },
      { count: LC.medium, short: "M", color: C.med },
      { count: LC.hard, short: "H", color: C.hard },
    ];
    const total = Math.max(1, bar.reduce((s, seg) => s + seg.count, 0));
    const barW = 460;
    const gap = 4;
    const usable = barW - gap * (bar.length - 1);
    let bx = 0;
    const rects = bar
      .map((seg, i) => {
        const isLast = i === bar.length - 1;
        const w = isLast ? barW - bx : Math.max(14, Math.round((seg.count / total) * usable));
        const r = `<rect x="${bx}" y="0" width="${w}" height="11" rx="5.5" fill="${seg.color}"/>`;
        bx += w + gap;
        return r;
      })
      .join("");
    barSvg = `<g transform="translate(52 344)">${rects}<text class="pr-mono" x="${barW + 18}" y="10" font-size="14" font-weight="600" fill="${C.ivory}">${bar.map((s) => `${s.count}${s.short}`).join(" · ")}</text></g>`;
  }

  let cx = 52;
  const chipY = 376;
  const chipsSvg = p.chips
    .map((label, i) => {
      const w = chipWidth(label, 13.5, 16);
      const delay = (0.9 + i * 0.08).toFixed(2);
      const svg = `<g class="pr-chip" style="animation-delay:${delay}s"><rect x="${cx}" y="${chipY}" width="${w}" height="32" rx="16" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-opacity=".4"/><text class="pr-mono" x="${cx + w / 2}" y="${chipY + 21}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${C.cyanSoft}">${esc(label)}</text></g>`;
      cx += w + 10;
      return svg;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 440" width="1200" height="440" role="img" aria-labelledby="${uid}-t">
  <title id="${uid}-t">${esc(p.title)}: ${esc(p.tagline)}</title>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="82%" cy="30%" r="55%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity="${C.glowOp}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <pattern id="${uid}-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="${C.cyan}" stroke-opacity=".08"/></pattern>
    <filter id="${uid}-glowf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${uid}-clip"><rect width="1200" height="440" rx="22"/></clipPath>
    <linearGradient id="${uid}-trace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".45" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
  </defs>
  <style>
    .pr-disp { font-family: ${DISPLAY}; }
    .pr-mono { font-family: ${MONO}; }
    .pr-sans { font-family: ${SANS}; }
    .pr-in { animation: pr-in 1s cubic-bezier(.16,1,.3,1) both; }
    .pr-d1 { animation-delay: .1s; } .pr-d2 { animation-delay: .32s; }
    .pr-chip { animation: pr-chip .6s cubic-bezier(.34,1.56,.64,1) both; }
    .pr-draw { stroke-dasharray: 720; stroke-dashoffset: 720; animation: pr-draw 1.8s cubic-bezier(.65,0,.35,1) .42s forwards; }
    .pr-trace { stroke-dasharray: 600 3280; stroke-dashoffset: 3880; animation: pr-trace 7s linear infinite; }
    @keyframes pr-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes pr-chip { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes pr-draw { to { stroke-dashoffset: 0; } }
    @keyframes pr-trace { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .pr-in, .pr-chip { animation: none; } .pr-draw { animation: none; stroke-dashoffset: 0; } .pr-trace, .pr-motion { display: none; } }
  </style>
  <g clip-path="url(#${uid}-clip)">
    <rect width="1200" height="440" fill="url(#${uid}-bg)"/>
    <rect x="740" width="460" height="440" fill="url(#${uid}-grid)"/>
    <rect width="1200" height="440" fill="url(#${uid}-glow)"/>
    <g class="pr-in pr-d1">
      <text class="pr-mono" x="52" y="54" font-size="15" font-weight="600" letter-spacing="2.4" fill="${C.cyan}">${esc(p.kicker)}</text>
      <text class="pr-disp" x="50" y="122" font-size="58" font-weight="600" letter-spacing="-1.4" fill="${C.ivory}">${esc(p.title)}</text>
      <text class="pr-sans" x="52" y="160" font-size="20" font-weight="500" fill="${C.ivory}">${esc(p.tagline)}</text>
      <text class="pr-sans" x="52" y="192" font-size="16" fill="${C.muted}">${esc(p.detail1)}</text>
      <text class="pr-sans" x="52" y="216" font-size="16" fill="${C.muted}">${esc(p.detail2)}</text>
      <text class="pr-mono" x="52" y="246" font-size="13.5" font-weight="600" fill="${C.cyanSoft}"><tspan fill="${C.violet}">STACK ›</tspan> ${esc(p.built)}</text>
      <line class="pr-draw" x1="52" y1="266" x2="736" y2="266" stroke="${C.cyan}" stroke-opacity=".32" stroke-width="1.2"/>
    ${metricsSvg}
      ${barSvg}
      ${chipsSvg}
    </g>
    <g class="pr-in pr-d2">${projectRightVisual(p.slug, C, uid)}</g>
    <rect x=".5" y=".5" width="1199" height="439" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
    <rect class="pr-trace" x=".5" y=".5" width="1199" height="439" rx="21.5" fill="none" stroke="url(#${uid}-trace)" stroke-width="1.6" stroke-linecap="round"/>
  </g>
</svg>
`;
}

/* ---------------------------------------------------------- CONSTELLATION */
function buildTechConstellation(tName) {
  const C = THEMES[tName];
  const uid = `tc-${tName}`;
  const panels = [
    { x: 32, y: 32, num: "01  LANGUAGES", l1: "Python", l1tag: "AI & ML", l2: "C++", l3: "C  ·  JavaScript", delay: "0.05s", td: "0.00s" },
    { x: 420, y: 32, num: "02  AI · ML · RAG", l1: "ChromaDB · RAG", l2: "Gemini  ·  Groq", l3: "NumPy · Pandas · Scikit-learn", delay: "0.2s", td: "-1.15s" },
    { x: 808, y: 32, num: "03  FRONTEND", l1: "React  ·  Next.js", l2: "Tailwind CSS", l3: "HTML5  ·  CSS3", delay: "0.35s", td: "-2.30s" },
    { x: 32, y: 288, num: "04  BACKEND & APIS", l1: "FastAPI  ·  Node.js", l2: "Express  ·  REST APIs", l3: "EJS Templating", delay: "0.5s", td: "-3.45s" },
    { x: 420, y: 288, num: "05  DATABASES & CLOUD", l1: "PostgreSQL · MongoDB", l2: "MySQL  ·  Docker", l3: "Vercel  ·  Netlify", delay: "0.65s", td: "-4.60s" },
    { x: 808, y: 288, num: "06  TOOLS & CS CORE", l1: "Git · GitHub · LeetHub", l2: "DSA  ·  OOP  ·  DBMS", l3: "VS Code  ·  Terminal", delay: "0.8s", td: "-5.75s" },
  ];

  const panelsSvg = panels
    .map(
      (p) => `
  <g class="tc-panel" style="animation-delay:${p.delay}"><g transform="translate(${p.x} ${p.y})">
    <rect width="360" height="220" rx="16" fill="${C.panel}" fill-opacity="${C.panelFillOp}" stroke="${C.cyan}" stroke-opacity=".26"/>
    <rect class="tc-trace" style="animation-delay:${p.td}" width="360" height="220" rx="16" fill="none" stroke="url(#${uid}-trace)" stroke-width="1.5" stroke-linecap="round"/>
    <text class="tc-mono" x="26" y="42" font-size="14" font-weight="600" letter-spacing="2" fill="${C.cyan}">${esc(p.num)}</text>
    <text class="tc-disp" x="26" y="102" font-size="${p.l1.length > 18 ? 28 : 34}" font-weight="600" fill="${C.ivory}">${esc(p.l1)}${p.l1tag ? ` <tspan font-size="12.5" class="tc-mono" fill="${C.violet}" dy="-14">${esc(p.l1tag)}</tspan>` : ""}</text>
    <text class="tc-disp" x="26" y="148" font-size="27" font-weight="500" fill="${C.ivory}">${esc(p.l2)}</text>
    <text class="tc-sans" x="26" y="188" font-size="18" fill="${C.muted}">${esc(p.l3)}</text>
  </g></g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540" width="1200" height="540" role="img" aria-labelledby="${uid}-title ${uid}-desc">
  <title id="${uid}-title">Tech stack</title>
  <desc id="${uid}-desc">Languages, AI/ML/RAG, Frontend, Backend, Databases &amp; Cloud, and CS Fundamentals.</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity="${C.glowOp}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${uid}-pulse"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${uid}-trace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".45" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
  </defs>
  <style>
    .tc-disp { font-family: ${DISPLAY}; }
    .tc-mono { font-family: ${MONO}; }
    .tc-sans { font-family: ${SANS}; }
    .tc-panel { animation: tc-in 1s cubic-bezier(.16,1,.3,1) both; }
    .tc-web { stroke-dasharray: 1800; stroke-dashoffset: 1800; animation: tc-draw 2.6s cubic-bezier(.65,0,.35,1) .8s forwards; }
    .tc-trace { stroke-dasharray: 210 1180; stroke-dashoffset: 1390; animation: tc-trace 7s linear infinite; }
    @keyframes tc-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes tc-draw { to { stroke-dashoffset: 0; } }
    @keyframes tc-trace { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .tc-panel { animation: none; } .tc-web { animation: none; stroke-dashoffset: 0; } .tc-trace, .tc-m { display: none; } }
  </style>
  <rect width="1200" height="540" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="540" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="539" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
  <path class="tc-web" d="M24 270 H1176 M406 24 V516 M794 24 V516" fill="none" stroke="${C.cyan}" stroke-opacity=".22"/>
  <circle class="tc-m" cx="0" cy="270" r="8" fill="url(#${uid}-pulse)" opacity="0">
    <animate attributeName="cx" values="24;1176" dur="9s" begin="2.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="9s" begin="2.8s" repeatCount="indefinite"/>
  </circle>
  <g fill="${C.bg1}" stroke="${C.cyan}">
    <rect x="400" y="264" width="12" height="12" transform="rotate(45 406 270)"/>
    <rect x="788" y="264" width="12" height="12" transform="rotate(45 794 270)"/>
  </g>
  ${panelsSvg}
</svg>
`;
}

/* ---------------------------------------------------------- GITHUB GLANCE */
function fmtShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

function buildGithubGlance(tName) {
  const C = THEMES[tName];
  const uid = `gg-${tName}`;
  const lr = stats?.github?.latestRepo || null;
  const displayPair = (lr?.name && profile.repoDisplayNames?.[lr.name]) || null;
  const fallbackName = lr?.name || "Active Project";
  const titleLinesSvg = displayPair
    ? `<text class="gg-disp" x="0" y="54" font-size="31" font-weight="600" fill="${C.ivory}">${esc(displayPair[0])}</text>
    <text class="gg-disp" x="0" y="88" font-size="${displayPair[1].length > 22 ? 21.5 : 26}" font-style="italic" font-weight="500" fill="${C.cyanSoft}">${esc(displayPair[1])}</text>`
    : `<text class="gg-disp" x="0" y="64" font-size="27" font-weight="600" fill="${C.ivory}">${esc(fallbackName.slice(0, 22))}</text>`;

  const commitCount = lr?.commits?.count ?? 0;
  const stars = lr?.stars ?? 0;
  const daysSpan = lr?.createdAt && lr?.pushedAt
    ? Math.max(1, Math.round((new Date(lr.pushedAt) - new Date(lr.createdAt)) / 86400000))
    : 0;
  const latestMeta = lr?.pushedAt
    ? `Updated ${fmtDate(lr.pushedAt)} · branch: ${lr.defaultBranch || "main"}`
    : "Live snapshot via GitHub Actions";
  const starWord = stars === 1 ? "star" : "stars";

  // Left-bottom compact real project stats
  const miniStats = [
    [String(commitCount), "COMMITS"],
    [`${daysSpan}d`, "ACTIVE SPAN"],
    [String(stars), starWord.toUpperCase()],
  ];
  const miniStatsSvg = miniStats
    .map(
      ([val, lbl], i) => `
    <g transform="translate(${i * 114} 170)">
      <text class="gg-disp" font-size="34" font-weight="600" fill="${C.ivory}">${esc(val)}</text>
      <text class="gg-mono" y="22" font-size="11.5" font-weight="600" letter-spacing="1.2" fill="${C.cyan}">${lbl}</text>
    </g>`
    )
    .join("");

  // Middle column: top 3 REAL recent commits from this project
  const recentCommits = (lr?.commits?.recent || []).slice(0, 3);
  const truncWord = (str, max = 46) => {
    const s = str.trim();
    const cap = s ? s[0].toUpperCase() + s.slice(1) : s;
    if (cap.length <= max) return cap;
    const cut = cap.slice(0, max - 1);
    const sp = cut.lastIndexOf(" ");
    return (sp > 20 ? cut.slice(0, sp) : cut).replace(/[,:;.&-]+$/, "").trimEnd() + "…";
  };
  const commitsSvg = recentCommits
    .map((c, i) => {
      const y = 36 + i * 62;
      const msg = truncWord(String(c.message || "commit").replace(/^[a-z]+(\([^)]+\))?:\s*/i, ""), 46);
      return `
    <g transform="translate(0 ${y})">
      <rect x="0" y="0" width="76" height="22" rx="6" fill="${C.panelSoft}" stroke="${C.violet}" stroke-opacity=".42"/>
      <text class="gg-mono" x="38" y="15" text-anchor="middle" font-size="11.5" font-weight="600" fill="${C.cyanSoft}">${esc(c.sha)}</text>
      <text class="gg-mono" x="86" y="15" font-size="11.5" fill="${C.muted}">${esc(fmtShortDate(c.date))}</text>
      <text class="gg-sans" x="0" y="42" font-size="14.5" fill="${C.ivory}">${esc(msg)}</text>
    </g>`;
    })
    .join("");

  // Right column: exact byte-weighted repo languages
  const langs = (lr?.languages || []).slice(0, 5);
  const totalBytes = Math.max(1, langs.reduce((s, l) => s + (l.bytes || l.pct || 0), 0));
  const barW = 290;
  const gap = 3;
  const usable = barW - gap * Math.max(0, langs.length - 1);
  const rawWidths = langs.map((l) => Math.max(5, Math.round(((l.bytes || l.pct || 0) / totalBytes) * usable)));
  const widthDiff = usable - rawWidths.reduce((s, w) => s + w, 0);
  if (rawWidths.length) rawWidths[0] = Math.max(10, rawWidths[0] + widthDiff);
  let lx = 0;
  const langRects = langs
    .map((l, i) => {
      const w = rawWidths[i];
      const r = `<rect x="${lx}" y="0" width="${w}" height="12" rx="${w < 10 ? 3 : 6}" fill="${LANG_COLORS[l.name] || C.violet}"/>`;
      lx += w + gap;
      return r;
    })
    .join("");
  const langLegend = langs
    .map((l, i) => {
      const label = l.name === "Jupyter Notebook" ? "Notebook" : l.name;
      return `<g transform="translate(0 ${38 + i * 28})"><circle cx="5" cy="-5" r="4.5" fill="${LANG_COLORS[l.name] || C.violet}"/><text class="gg-mono" x="18" y="0" font-size="13.5" fill="${C.muted}">${esc(label)}</text><text class="gg-mono" x="${barW}" y="0" text-anchor="end" font-size="13.5" font-weight="600" fill="${C.ivory}">${l.pct}%</text></g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 286" width="1200" height="286" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">Currently building: ${esc(displayPair ? displayPair.join(" ") : fallbackName)}</title>
  <desc id="${uid}-d">${commitCount} commits across ${daysSpan} days, ${stars} ${starWord}, live progress from ${esc(lr?.fullName || fallbackName)}.</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tName === "dark" ? "#120E28" : "#FAF8FF"}"/><stop offset="1" stop-color="${tName === "dark" ? "#070512" : "#F3EFFE"}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="12%" cy="50%" r="55%"><stop offset="0" stop-color="${tName === "dark" ? "#5B21B6" : "#DDD6FE"}" stop-opacity=".58"/><stop offset="1" stop-color="${tName === "dark" ? "#5B21B6" : "#DDD6FE"}" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    .gg-disp { font-family: ${DISPLAY}; }
    .gg-mono { font-family: ${MONO}; }
    .gg-sans { font-family: ${SANS}; }
    .gg-pulse { animation: ggp 2.4s ease-in-out infinite; }
    @keyframes ggp { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
    @media (prefers-reduced-motion: reduce) { .gg-pulse { animation: none; } }
  </style>
  <rect width="1200" height="286" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="286" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="285" rx="21.5" fill="none" stroke="${C.violet}" stroke-opacity=".34"/>

  <!-- Left: Live Project Identity + Stats -->
  <g transform="translate(38 42)">
    <circle class="gg-pulse" cx="6" cy="4" r="5" fill="${C.green}"/>
    <text class="gg-mono" x="20" y="9" font-size="13.5" font-weight="600" letter-spacing="2" fill="${C.violet}">CURRENTLY BUILDING</text>
    ${titleLinesSvg}
    <text class="gg-mono" x="0" y="120" font-size="12.5" fill="${C.muted}">${esc(latestMeta)}</text>
    ${miniStatsSvg}
  </g>

  <line x1="404" y1="34" x2="404" y2="252" stroke="${C.violet}" stroke-opacity=".26"/>

  <!-- Middle: Live Recent Commits -->
  <g transform="translate(432 42)">
    <text class="gg-mono" x="0" y="9" font-size="13.5" font-weight="600" letter-spacing="2" fill="${C.cyan}">RECENT PROGRESS (LIVE COMMITS)</text>
    ${commitsSvg || `<text class="gg-sans" x="0" y="64" font-size="15" fill="${C.muted}">Live commit history syncs daily.</text>`}
  </g>

  <line x1="846" y1="34" x2="846" y2="252" stroke="${C.violet}" stroke-opacity=".26"/>

  <!-- Right: Exact Project Languages (by bytes) -->
  <g transform="translate(874 42)">
    <text class="gg-mono" x="0" y="9" font-size="13.5" font-weight="600" letter-spacing="2" fill="${C.cyan}">CODEBASE BREAKDOWN</text>
    <g transform="translate(0 36)">
      ${langRects}
      ${langLegend}
    </g>
  </g>
</svg>
`;
}

/* ---------------------------------------------------------- CERTIFICATIONS */
function wrapTextLines(str, maxChars = 30, maxLines = 2) {
  const words = String(str || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + " " + w).length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(" ").split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(usedWords).join(" ");
  if (remaining) {
    lines.push(remaining.length > maxChars ? remaining.slice(0, maxChars - 1).trimEnd() + "…" : remaining);
  } else if (cur && lines.length < maxLines) {
    lines.push(cur);
  }
  return lines.slice(0, maxLines);
}

function buildCertifications(tName) {
  const C = THEMES[tName];
  const uid = `ce-${tName}`;
  const certs = profile.certifications || [];
  const cols = 3;
  const cardW = 366;
  const cardH = 122;
  const gapX = 20;
  const gapY = 18;
  const padX = 31;
  const padY = 30;
  const totalSlots = certs.length + 1; // +1 summary card for Google Drive proofs
  const rows = Math.ceil(totalSlots / cols);
  const svgH = padY * 2 + rows * cardH + (rows - 1) * gapY;

  const tilesSvg = certs
    .map((cert, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = padX + col * (cardW + gapX);
      const y = padY + row * (cardH + gapY);
      const num = cert.id || String(i + 1).padStart(2, "0");
      const cat = cert.category || cert.issuer.toUpperCase();
      const titleLines = wrapTextLines(cert.name, 33, 2);
      const issuerShort =
        cert.issuer.length > 34
          ? cert.issuer
              .replace("Government Senior Secondary School, ", "GSSS ")
          : cert.issuer;
      const titleSvg = titleLines
        .map(
          (ln, li) =>
            `<text class="ce-sans" x="20" y="${56 + li * 21}" font-size="15" font-weight="600" fill="${C.ivory}">${esc(ln)}</text>`
        )
        .join("");

      return `
  <g class="ce-tile" style="animation-delay:${(0.06 + i * 0.035).toFixed(2)}s"><g transform="translate(${x} ${y})">
    <rect width="${cardW}" height="${cardH}" rx="14" fill="${C.panel}" stroke="${C.cyan}" stroke-opacity=".26"/>
    <rect x="0" y="0" width="3.5" height="${cardH}" rx="2" fill="${i % 2 === 0 ? C.violet : C.cyan}"/>
    <text class="ce-mono" x="20" y="28" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${C.cyan}">${esc(num)} · ${esc(cat)}</text>
    <text class="ce-mono" x="${cardW - 16}" y="28" text-anchor="end" font-size="11" fill="${C.muted}">${esc(cert.date)}</text>
    <line x1="20" y1="36" x2="${cardW - 16}" y2="36" stroke="${C.cyan}" stroke-opacity=".16"/>
    ${titleSvg}
    <text class="ce-mono" x="20" y="${cardH - 16}" font-size="11.5" fill="${C.cyanSoft}">${esc(issuerShort)}</text>
  </g></g>`;
    })
    .join("");

  // Final slot: verified proofs summary tile
  const sumCol = certs.length % cols;
  const sumRow = Math.floor(certs.length / cols);
  const sumX = padX + sumCol * (cardW + gapX);
  const sumY = padY + sumRow * (cardH + gapY);
  const summaryTile = `
  <g class="ce-tile" style="animation-delay:${(0.06 + certs.length * 0.035).toFixed(2)}s"><g transform="translate(${sumX} ${sumY})">
    <rect width="${cardW}" height="${cardH}" rx="14" fill="${C.violetDeep}" fill-opacity=".38" stroke="${C.cyan}" stroke-opacity=".55" stroke-dasharray="6 4"/>
    <text class="ce-mono" x="22" y="34" font-size="12" font-weight="700" letter-spacing="1.4" fill="${C.cyan}">ALL VERIFIED PROOFS</text>
    <text class="ce-sans" x="22" y="68" font-size="22" font-weight="700" fill="${C.ivory}">${certs.length} PDF Certificates ↗</text>
    <text class="ce-mono" x="22" y="98" font-size="11.5" fill="${C.cyanSoft}">Click below to open Google Drive</text>
  </g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${svgH}" width="1200" height="${svgH}" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">All ${certs.length} Verified Certifications</title>
  <desc id="${uid}-d">${certs.length} verified PDF credentials across IBM, Uplyx Solutions, The Times Foundation, Government Senior Secondary School Jagatpur Jattan, CodingBlocks LPU, Infosys Springboard, Cisco Networking Academy, Coursera, NeoColab, and Tech Veda.</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="15%" cy="100%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".5"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    .ce-mono { font-family: ${MONO}; }
    .ce-sans { font-family: ${SANS}; }
    .ce-tile { animation: ce-in .75s cubic-bezier(.34,1.3,.64,1) both; }
    @keyframes ce-in { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .ce-tile { animation: none; } }
  </style>
  <rect width="1200" height="${svgH}" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="${svgH}" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="${svgH - 1}" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
  ${tilesSvg}
  ${summaryTile}
</svg>
`;
}

/* ----------------------------------------------------------- CONNECT CARD */
function buildConnectCard(tName) {
  const C = THEMES[tName];
  const uid = `cn-${tName}`;
  const row1 = [
    ["EMAIL", "shineravnoor.2007@gmail.com", C.cyan],
    ["LINKEDIN", "/in/ravnoor-kaur-rk2007", C.violet],
    ["GITHUB", "github.com/ravnoor-1407", C.green],
  ];
  const row2 = [
    ["EDITORIAL PORTFOLIO", "ravnoor-1407.github.io/ravnoor-1407", C.cyanSoft],
    ["VIDEO PORTFOLIO", "student-video-portfolio.vercel.app", C.violet],
  ];
  const row1Svg = row1
    .map(
      ([lbl, val, acc], i) => `
    <g transform="translate(${40 + i * 380} 162)">
      <rect width="360" height="78" rx="14" fill="${C.panel}" stroke="${acc}" stroke-opacity=".38"/>
      <rect x="0" y="16" width="3.5" height="46" rx="1.75" fill="${acc}"/>
      <text class="cn-mono" x="20" y="33" font-size="13" font-weight="600" letter-spacing="1.8" fill="${acc}">${lbl}</text>
      <text class="cn-sans" x="20" y="60" font-size="16" font-weight="600" fill="${C.ivory}">${esc(val)}</text>
    </g>`
    )
    .join("");
  const row2Svg = row2
    .map(
      ([lbl, val, acc], i) => `
    <g transform="translate(${40 + i * 570} 256)">
      <rect width="550" height="78" rx="14" fill="${C.panel}" stroke="${acc}" stroke-opacity=".46"/>
      <rect x="0" y="16" width="3.5" height="46" rx="1.75" fill="${acc}"/>
      <text class="cn-mono" x="20" y="33" font-size="13" font-weight="600" letter-spacing="1.8" fill="${acc}">${lbl}</text>
      <text class="cn-sans" x="20" y="60" font-size="16.5" font-weight="600" fill="${C.ivory}">${esc(val)}</text>
    </g>`
    )
    .join("");
  const channelsSvg = row1Svg + row2Svg;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 368" width="1200" height="368" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">Connect with ${esc(profile.name)}</title>
  <desc id="${uid}-d">Open to software engineering and AI/ML internships. Reach out via Email, LinkedIn, GitHub, Editorial Portfolio, or Video Portfolio.</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity="${C.glowOp}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    .cn-disp { font-family: ${DISPLAY}; }
    .cn-mono { font-family: ${MONO}; }
    .cn-sans { font-family: ${SANS}; }
    .cn-pulse { animation: cnp 2.2s ease-in-out infinite; }
    @keyframes cnp { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
    @media (prefers-reduced-motion: reduce) { .cn-pulse { animation: none; } }
  </style>
  <rect width="1200" height="368" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="368" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="367" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>

  <g transform="translate(40 34)">
    <rect width="260" height="34" rx="17" fill="${C.panel}" stroke="${C.green}" stroke-opacity=".5"/>
    <circle class="cn-pulse" cx="18" cy="17" r="4.5" fill="${C.green}"/>
    <text class="cn-mono" x="32" y="22" font-size="13.5" font-weight="600" letter-spacing="1.4" fill="${C.green}">OPEN TO INTERNSHIPS</text>
  </g>
  <text class="cn-disp" x="40" y="128" font-size="44" font-weight="600" letter-spacing="-1" fill="${C.ivory}">Always happy to talk <tspan font-style="italic" font-weight="500" fill="${C.cyanSoft}">AI, code &amp; internships.</tspan></text>
  <text class="cn-mono" x="1160" y="56" text-anchor="end" font-size="14" font-weight="600" letter-spacing="1.8" fill="${C.muted}">${esc(profile.location.toUpperCase())}</text>
  ${channelsSvg}
</svg>
`;
}

/* ------------------------------------------------------------------ FOOTER */
function buildFooter(tName) {
  const C = THEMES[tName];
  const uid = `sig-${tName}`;
  const sparks = [
    [167, 109, 1.5, 5.9, 0.8],
    [216, 44, 1.6, 5.3, 0.3],
    [240, 53, 1.8, 6.0, 3.4],
    [374, 113, 1.3, 6.8, 4.2],
    [451, 108, 1.2, 7.3, 2.4],
    [697, 94, 1.8, 4.2, 1.2],
    [743, 83, 1.5, 7.4, 0.7],
    [915, 78, 1.6, 5.1, 3.5],
    [1012, 60, 1.4, 6.2, 1.6],
  ]
    .map(
      ([x, endY, r, dur, begin]) =>
        `<circle cx="${x}" cy="240" r="${r}"><animate attributeName="cy" values="242;${endY}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`
    )
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 244" width="1200" height="244" role="img" aria-labelledby="${uid}-title">
  <title id="${uid}-title">${esc(profile.name)} — Building practical systems through continuous learning.</title>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/></linearGradient>
    <radialGradient id="${uid}-glow" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity="${C.glowOp}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${uid}-line" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="1100" y2="0"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity="0"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></linearGradient>
  </defs>
  <style>
    .sg-disp { font-family: ${DISPLAY}; }
    .sg-mono { font-family: ${MONO}; }
    .sg-name { stroke: ${C.cyanSoft}; stroke-width: 1.2; fill: ${C.cyanSoft}; fill-opacity: 0; stroke-dasharray: 950; stroke-dashoffset: 950; animation: sg-write 3.4s cubic-bezier(.65,0,.35,1) .3s forwards; }
    .sg-rule { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: sg-draw 2.2s cubic-bezier(.65,0,.35,1) 1.5s forwards; }
    .sg-in { animation: sg-in 1.3s ease 2.4s both; }
    @keyframes sg-write { 70% { stroke-dashoffset: 0; fill-opacity: 0; } 100% { stroke-dashoffset: 0; fill-opacity: 1; } }
    @keyframes sg-draw { to { stroke-dashoffset: 0; } }
    @keyframes sg-in { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .sg-name { animation: none; stroke-dashoffset: 0; fill-opacity: 1; } .sg-rule { animation: none; stroke-dashoffset: 0; } .sg-in { animation: none; } .sg-sparks { display: none; } }
  </style>
  <rect width="1200" height="244" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="1200" height="244" rx="22" fill="url(#${uid}-glow)"/>
  <rect x=".5" y=".5" width="1199" height="243" rx="21.5" fill="none" stroke="${C.cyan}" stroke-opacity="${C.borderOp}"/>
  <g class="sg-sparks" fill="${C.cyanSoft}" opacity=".9">${sparks}</g>
  <text class="sg-disp sg-name" x="600" y="108" text-anchor="middle" font-size="84" font-style="italic" font-weight="500" letter-spacing="-1">${esc(profile.firstName)}</text>
  <path class="sg-rule" d="M100 138 H1100" stroke="url(#${uid}-line)" stroke-width="1.3"/>
  <circle cx="600" cy="138" r="3.5" fill="${C.ivory}" class="sg-in"><animate attributeName="r" values="3.5;5.5;3.5" dur="3.2s" repeatCount="indefinite"/></circle>
  <g class="sg-in">
    <text class="sg-disp" x="600" y="182" text-anchor="middle" font-size="25" font-style="italic" font-weight="500" fill="${C.ivory}">Building practical systems through continuous learning.</text>
    <text class="sg-mono" x="600" y="216" text-anchor="middle" font-size="14" font-weight="600" letter-spacing="2.8" fill="${C.muted}">GROUNDED AI · FULL-STACK ENGINEERING · ${esc(profile.location.toUpperCase())}</text>
  </g>
</svg>
`;
}

/* ------------------------------------------------------------------- RUN */
let count = 0;
for (const theme of ["dark"]) {
  write("ravnoor-hero-portrait", theme, buildHero(theme)); count++;
  write("title-about", theme, buildTitle(theme, "ta", "01", "ABOUT", "WHO I AM", "Hello, I'm", "Ravnoor.")); count++;
  write("title-recognition", theme, buildTitle(theme, "tr", "02", "RECOGNITION", "EXPERIENCE & HACKATHONS", "Proof, on the", "record.")); count++;
  write("title-work-v2", theme, buildTitle(theme, "tw", "03", "SELECTED WORK", `ALL ${profile.projects.length} PUBLIC REPOS`, "Products, not", "assignments.")); count++;
  write("title-toolkit", theme, buildTitle(theme, "tt", "04", "TOOLKIT", "LANGUAGES & STACK", "The tools I", "reach for.")); count++;
  write("title-commits", theme, buildTitle(theme, "tc", "05", "COMMIT LOG", "LIVE ACTIVITY & STATS", "A year of", "building.")); count++;
  write("title-certifications", theme, buildTitle(theme, "tce", "06", "CERTIFICATIONS", `${profile.certifications.length} PDF PROOFS`, "Credentials,", "earned.")); count++;
  write("title-connect", theme, buildTitle(theme, "tco", "07", "CONNECT", "OPEN TO INTERNSHIPS", "Let's build something", "impactful.")); count++;
  write("about-intro", theme, buildAbout(theme)); count++;
  write("achievement-motif-v2", theme, buildAchievements(theme)); count++;
  for (const p of profile.projects) {
    const outName = p.slug === "video-portfolio" ? "project-video-portfolio-v2" : `project-${p.slug}`;
    write(outName, theme, buildProjectCard(p, theme)); count++;
  }
  write("tech-constellation-v2", theme, buildTechConstellation(theme)); count++;
  write("github-glance-v4", theme, buildGithubGlance(theme)); count++;
  write("certifications-v3", theme, buildCertifications(theme)); count++;
  write("connect-card-v2", theme, buildConnectCard(theme)); count++;
  write("footer-signature-v2", theme, buildFooter(theme)); count++;
}

console.log(`Generated ${count} dark blue & purple editorial SVG assets in assets/ from site/data/profile.json.`);
