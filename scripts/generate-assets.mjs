#!/usr/bin/env node
/**
 * Generates editorial animated SVG assets for Ravnoor Kaur's GitHub profile
 * README, modeled on the Sushmitadasari-main editorial layout and styled with
 * the portfolio's "Cyber Midnight & Electric Purple" palette:
 *   - assets/ravnoor-hero-portrait.svg (1200x480)
 *   - assets/title-{about,recognition,work,toolkit,commits,certifications,connect}.svg (1200x120)
 *   - assets/about-intro.svg (1200x420)
 *   - assets/achievement-motif-v2.svg (1200x430)
 *   - assets/project-{nyaya-sahayak,portfolio,webdev-progress,leetcode-dsa}.svg (1200x370)
 *   - assets/tech-constellation-v2.svg (1200x500)
 *   - assets/certifications.svg (1200x420)
 *   - assets/footer-signature-v2.svg (1200x230)
 */

import fs from "node:fs";
import path from "node:path";

const C = {
  bg0: "#0B1020",
  bg1: "#050814",
  bgDeep: "#10162F",
  panel: "#0E1529",
  panelSoft: "#161F3F",
  violetDeep: "#4C1D95",
  violet: "#8B5CF6",
  cyan: "#22D3EE",
  cyanSoft: "#67E8F9",
  ivory: "#F8FAFC",
  muted: "#94A3B8",
  faint: "#64748B",
  gold: "#38BDF8",
  easy: "#22C55E",
  med: "#F59E0B",
  hard: "#F43F5E",
};

const SERIF = `Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`;

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Conservative monospace char width estimate + generous horizontal padding so
// chips never clip across Windows/macOS/Linux fonts.
const chipWidth = (text, fontSize = 11.5, padX = 16) =>
  Math.ceil(text.length * fontSize * 0.64 + padX * 2);

const OUT_DIR = path.resolve("assets");
fs.mkdirSync(OUT_DIR, { recursive: true });

const write = (name, svg) => {
  fs.writeFileSync(path.join(OUT_DIR, name), svg.replace(/\r\n/g, "\n"), "utf8");
};

// Load portrait if present
const portraitPath = path.resolve("site/assets/img/ravnoor-portrait-editorial.jpg");
const portraitB64 = fs.existsSync(portraitPath)
  ? fs.readFileSync(portraitPath).toString("base64")
  : "";

// Shared profile stats (single source of truth inside this generator)
const PROFILE = {
  cgpa: "8.44",
  classXII: "82%",
  classX: "91%",
  internships: "2",
  certifications: "10",
  leetcode: { easy: 11, medium: 7, hard: 1 },
};
const lcTotal = PROFILE.leetcode.easy + PROFILE.leetcode.medium + PROFILE.leetcode.hard;

/* ------------------------------------------------------------------ HERO */
function buildHero() {
  const portraitBlock = portraitB64
    ? `<image href="data:image/jpeg;base64,${portraitB64}" x="847" y="84" width="236" height="296" preserveAspectRatio="xMidYMin slice"/>`
    : `<rect x="847" y="84" width="236" height="296" fill="${C.panelSoft}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480" width="1200" height="480" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Ravnoor Kaur — Aspiring Software Developer &amp; AI/ML Undergrad.</title>
  <desc id="hero-desc">B.Tech CSE (AI &amp; ML) at Lovely Professional University, CGPA ${PROFILE.cgpa}. Building grounded AI assistants and clean, fast full-stack web applications.</desc>

  <defs>
    <radialGradient id="hero-bg" cx="72%" cy="38%" r="80%">
      <stop offset="0" stop-color="#161F3F"/>
      <stop offset=".55" stop-color="${C.bg0}"/>
      <stop offset="1" stop-color="${C.bg1}"/>
    </radialGradient>
    <radialGradient id="hero-light-a" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".75"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hero-light-b" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity=".22"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hero-name-grad" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="460" y2="0">
      <stop offset="0" stop-color="${C.ivory}"/>
      <stop offset=".55" stop-color="${C.cyanSoft}"/>
      <stop offset="1" stop-color="${C.violet}"/>
    </linearGradient>
    <linearGradient id="hero-sheen" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="-40" y2="0">
      <stop offset="0" stop-color="${C.ivory}" stop-opacity="0"/>
      <stop offset=".5" stop-color="#FFFFFF" stop-opacity=".85"/>
      <stop offset="1" stop-color="${C.ivory}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="0 0;760 0;760 0" keyTimes="0;.35;1" dur="8s" begin="3s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="hero-scan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/>
      <stop offset=".5" stop-color="${C.cyan}" stop-opacity=".07"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hero-rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.violet}" stop-opacity="0"/>
      <stop offset=".2" stop-color="${C.cyan}"/>
      <stop offset=".75" stop-color="${C.violet}"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hero-orbit-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity=".6"/>
      <stop offset="1" stop-color="${C.violetDeep}" stop-opacity=".08"/>
    </linearGradient>
    <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${C.cyan}" stroke-opacity=".07" stroke-width="1"/>
    </pattern>
    <radialGradient id="hero-grid-fade" cx="68%" cy="45%" r="55%">
      <stop offset="0" stop-color="#fff"/>
      <stop offset="1" stop-color="#000"/>
    </radialGradient>
    <mask id="hero-grid-mask">
      <rect width="1200" height="480" fill="url(#hero-grid-fade)"/>
    </mask>
    <filter id="hero-glow" x="-20%" y="-200%" width="140%" height="500%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="hero-arch"><path d="M847 380 V202 A118 118 0 0 1 1083 202 V380 Z"/></clipPath>
    <linearGradient id="hero-photo-grade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".62" stop-color="${C.bg0}" stop-opacity="0"/>
      <stop offset=".88" stop-color="${C.bg0}" stop-opacity=".42"/>
      <stop offset="1" stop-color="${C.bg1}" stop-opacity=".86"/>
    </linearGradient>
    <linearGradient id="hero-photo-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset=".5" stop-color="#FFFFFF" stop-opacity=".18"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hero-frame-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.cyan}"/>
      <stop offset=".5" stop-color="${C.violet}"/>
      <stop offset="1" stop-color="${C.gold}"/>
    </linearGradient>
    <path id="hero-signal-path" d="M600 342 C 680 338, 740 330, 780 318 S 828 300, 847 300"/>
    <clipPath id="hero-clip"><rect width="1200" height="480" rx="20"/></clipPath>
  </defs>

  <style>
    .hero-serif { font-family: ${SERIF}; }
    .hero-mono { font-family: ${MONO}; }
    .hero-sans { font-family: ${SANS}; }
    .hero-rise { animation: hero-rise 1.3s cubic-bezier(.16,1,.3,1) both; }
    .hero-fade { animation: hero-fade 1.5s cubic-bezier(.16,1,.3,1) both; }
    .d1 { animation-delay: .12s; } .d2 { animation-delay: .3s; } .d3 { animation-delay: .52s; }
    .d4 { animation-delay: .78s; } .d5 { animation-delay: 1.05s; } .d6 { animation-delay: 1.35s; }
    .hero-draw { stroke-dasharray: 900; stroke-dashoffset: 900; animation: hero-draw 2.2s cubic-bezier(.65,0,.35,1) .8s forwards; }
    .hero-signal { stroke-dasharray: 500; stroke-dashoffset: 500; animation: hero-draw 2s cubic-bezier(.65,0,.35,1) 2s forwards; }
    .hero-portrait { animation: hero-photo 1.5s cubic-bezier(.16,1,.3,1) .45s both; }
    .hero-frame { stroke-dasharray: 900; stroke-dashoffset: 900; animation: hero-draw 2.2s cubic-bezier(.65,0,.35,1) .9s forwards; }
    @keyframes hero-photo { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
    @keyframes hero-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
    @keyframes hero-fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes hero-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .hero-rise, .hero-fade, .hero-portrait { animation: none; }
      .hero-frame, .hero-draw, .hero-signal { animation: none; stroke-dashoffset: 0; }
      .hero-motion { display: none; }
    }
  </style>

  <g clip-path="url(#hero-clip)">
    <rect width="1200" height="480" fill="url(#hero-bg)"/>

    <!-- Ambient glow fields -->
    <ellipse cx="900" cy="140" rx="420" ry="300" fill="url(#hero-light-a)">
      <animateTransform attributeName="transform" type="translate" values="0 0; -55 26; 0 0" dur="22s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
    </ellipse>
    <ellipse cx="180" cy="460" rx="360" ry="220" fill="url(#hero-light-b)">
      <animateTransform attributeName="transform" type="translate" values="0 0; 65 -22; 0 0" dur="28s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
    </ellipse>

    <!-- Grid + scanline -->
    <rect width="1200" height="480" fill="url(#hero-grid)" mask="url(#hero-grid-mask)"/>
    <rect class="hero-motion" x="0" y="-140" width="1200" height="140" fill="url(#hero-scan)">
      <animate attributeName="y" values="-140;480" dur="11s" begin="2s" repeatCount="indefinite"/>
    </rect>

    <!-- Drifting particles -->
    <g class="hero-motion" fill="${C.cyanSoft}">
      <circle cx="560" cy="120" r="1.4"><animate attributeName="opacity" values="0;.9;0" dur="4.2s" repeatCount="indefinite"/><animate attributeName="cy" values="120;96" dur="4.2s" repeatCount="indefinite"/></circle>
      <circle cx="700" cy="70" r="1.1"><animate attributeName="opacity" values="0;.8;0" dur="5.6s" begin="1s" repeatCount="indefinite"/><animate attributeName="cy" values="70;48" dur="5.6s" begin="1s" repeatCount="indefinite"/></circle>
      <circle cx="1120" cy="380" r="1.6"><animate attributeName="opacity" values="0;.9;0" dur="4.8s" begin="2s" repeatCount="indefinite"/><animate attributeName="cy" values="380;352" dur="4.8s" begin="2s" repeatCount="indefinite"/></circle>
      <circle cx="760" cy="420" r="1.2"><animate attributeName="opacity" values="0;.7;0" dur="6s" begin=".5s" repeatCount="indefinite"/><animate attributeName="cy" values="420;396" dur="6s" begin=".5s" repeatCount="indefinite"/></circle>
      <circle cx="1060" cy="60" r="1.3"><animate attributeName="opacity" values="0;.85;0" dur="5s" begin="3s" repeatCount="indefinite"/><animate attributeName="cy" values="60;40" dur="5s" begin="3s" repeatCount="indefinite"/></circle>
      <circle cx="640" cy="250" r="1"><animate attributeName="opacity" values="0;.7;0" dur="4.4s" begin="2.5s" repeatCount="indefinite"/><animate attributeName="cy" values="250;226" dur="4.4s" begin="2.5s" repeatCount="indefinite"/></circle>
    </g>

    <!-- Orbital rings framing portrait -->
    <g transform="translate(965 232)" class="hero-fade d3">
      <circle r="212" fill="none" stroke="${C.violet}" stroke-opacity=".18" stroke-dasharray="1 10">
        <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="140s" repeatCount="indefinite"/>
      </circle>
      <circle r="190" fill="none" stroke="url(#hero-orbit-grad)" stroke-width="1"/>
      <circle r="160" fill="none" stroke="${C.cyan}" stroke-opacity=".18" stroke-dasharray="2 7"/>
      <g class="hero-motion">
        <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="95s" repeatCount="indefinite"/>
        <circle cx="0" cy="160" r="2.5" fill="${C.ivory}"/>
        <circle cx="-160" cy="0" r="2" fill="${C.cyan}" fill-opacity=".8"/>
      </g>
    </g>

    <!-- Editorial arched portrait (crisp color, subtle bottom vignette) -->
    <g class="hero-portrait">
      <path d="M835 392 V202 A130 130 0 0 1 1095 202 V392 Z" fill="none" stroke="${C.violet}" stroke-opacity=".3">
        <animate attributeName="stroke-opacity" values=".18;.52;.18" dur="5s" repeatCount="indefinite"/>
      </path>
      <g clip-path="url(#hero-arch)">
        <rect x="847" y="84" width="236" height="296" fill="${C.panelSoft}"/>
        ${portraitBlock}
        <rect x="847" y="84" width="236" height="296" fill="url(#hero-photo-grade)"/>
        <rect class="hero-motion" x="700" y="84" width="90" height="296" fill="url(#hero-photo-sheen)" transform="skewX(-14)">
          <animate attributeName="x" values="700;1260;1260" keyTimes="0;.3;1" dur="9s" begin="3.5s" repeatCount="indefinite"/>
        </rect>
      </g>
      <path class="hero-frame" d="M847 380 V202 A118 118 0 0 1 1083 202 V380 Z" fill="none" stroke="url(#hero-frame-grad)" stroke-width="1.6"/>
      <path d="M829 290 v-22 h22" fill="none" stroke="${C.cyan}" stroke-opacity=".8"/>
      <path d="M1101 398 v-22 M1101 398 h-22" fill="none" stroke="${C.cyan}" stroke-opacity=".8"/>
    </g>

    <!-- Orbiting nodes & layer labels -->
    <g transform="translate(965 232)" class="hero-fade d4">
      <g class="hero-motion">
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="70s" repeatCount="indefinite"/>
        <circle cx="190" cy="0" r="3.5" fill="${C.cyan}" filter="url(#hero-glow)"/>
        <circle cx="-134" cy="-134" r="2.2" fill="${C.violet}"/>
      </g>
      <g class="hero-mono" font-size="11" letter-spacing="1.6" fill="${C.muted}">
        <g transform="translate(-118 -152)"><circle r="3" fill="${C.cyan}"/><text x="10" y="4">RAG</text></g>
        <g transform="translate(150 -96)"><circle r="3" fill="${C.violet}"/><text x="10" y="4">API</text></g>
        <g transform="translate(150 110)"><circle r="3" fill="${C.cyan}"/><text x="10" y="4">DATA</text></g>
        <g transform="translate(-158 40)"><circle r="3" fill="${C.violet}"/><text x="-14" y="4" text-anchor="end">UI</text></g>
      </g>
    </g>

    <!-- Signal path -->
    <use href="#hero-signal-path" class="hero-signal" fill="none" stroke="${C.cyan}" stroke-opacity=".5" stroke-width="1.2"/>
    <circle class="hero-motion" r="3" fill="${C.ivory}" filter="url(#hero-glow)" opacity=".9">
      <animateMotion dur="5s" repeatCount="indefinite" begin="4.2s" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1">
        <mpath href="#hero-signal-path"/>
      </animateMotion>
    </circle>

    <!-- Terminal indicator pill -->
    <g class="hero-fade d1" transform="translate(72 62)">
      <rect width="342" height="34" rx="17" fill="${C.bg0}" stroke="${C.cyan}" stroke-opacity=".32"/>
      <circle cx="20" cy="17" r="4" fill="${C.cyan}">
        <animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/>
      </circle>
      <text class="hero-mono" x="34" y="21.5" font-size="12" fill="${C.muted}">~/ravnoor<tspan fill="${C.cyan}"> $ </tspan><tspan fill="${C.ivory}">build --open-to-intern</tspan></text>
      <rect x="319" y="10" width="7" height="14" fill="${C.cyanSoft}">
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/>
      </rect>
    </g>

    <!-- Eyebrow -->
    <g class="hero-rise d2">
      <line x1="72" y1="136" x2="104" y2="136" stroke="${C.cyan}"/>
      <text class="hero-mono" x="116" y="140" font-size="12.5" letter-spacing="3.2" fill="${C.cyan}">AI &amp; ML · FULL-STACK · PROBLEM SOLVING</text>
    </g>

    <!-- Name -->
    <text class="hero-serif hero-rise d3" x="68" y="232" font-size="92" font-weight="300" letter-spacing="-2.5" fill="${C.ivory}">Ravnoor</text>
    <text class="hero-serif hero-rise d4" x="68" y="318" font-size="92" font-style="italic" font-weight="300" letter-spacing="-2.5" fill="url(#hero-name-grad)">Kaur<tspan fill="${C.cyan}">.</tspan></text>

    <!-- Sheen sweep -->
    <g class="hero-fade d6 hero-motion" pointer-events="none">
      <text class="hero-serif" x="68" y="232" font-size="92" font-weight="300" letter-spacing="-2.5" fill="url(#hero-sheen)">Ravnoor</text>
      <text class="hero-serif" x="68" y="318" font-size="92" font-style="italic" font-weight="300" letter-spacing="-2.5" fill="url(#hero-sheen)">Kaur.</text>
    </g>

    <!-- Rule -->
    <path class="hero-draw" d="M72 346 C 220 340, 420 352, 600 342" fill="none" stroke="url(#hero-rule)" stroke-width="1.6"/>

    <!-- Subtitle -->
    <text class="hero-sans hero-rise d5" x="72" y="388" font-size="17.5" fill="${C.ivory}">Aspiring Software Developer <tspan fill="${C.faint}">·</tspan> B.Tech CSE (AI &amp; ML), LPU</text>
    <text class="hero-sans hero-rise d6" x="72" y="418" font-size="15" fill="${C.muted}">Building grounded AI assistants and clean, fast full-stack web applications.</text>
    <text class="hero-mono hero-rise d6" x="72" y="446" font-size="12" letter-spacing="1.6" fill="${C.cyanSoft}">${PROFILE.cgpa} CGPA <tspan fill="${C.faint}">·</tspan> ${PROFILE.internships} INTERNSHIPS <tspan fill="${C.faint}">·</tspan> ${PROFILE.certifications} CERTIFICATIONS <tspan fill="${C.faint}">·</tspan> PUNJAB, INDIA</text>
  </g>

  <rect x=".5" y=".5" width="1199" height="479" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".2"/>
</svg>
`;
}

/* ---------------------------------------------------------- SECTION TITLES */
function buildTitle(id, num, label, rightTag, lead, accentWord) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" width="1200" height="120" role="img" aria-label="${num} ${esc(label)}: ${esc(lead)} ${esc(accentWord)}">
  <defs>
    <linearGradient id="${id}-line" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="1160" y2="0">
      <stop offset="0" stop-color="${C.cyan}"/><stop offset=".6" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-sheen" gradientUnits="userSpaceOnUse" x1="-300" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="${C.cyanSoft}"/><stop offset=".5" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.violet}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="0 0;1500 0;1500 0" keyTimes="0;.4;1" dur="7s" begin="1.5s" repeatCount="indefinite"/>
    </linearGradient>
    <radialGradient id="${id}-pulse"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    .${id}-serif { font-family: ${SERIF}; }
    .${id}-mono { font-family: ${MONO}; }
    .${id}-in { animation: ${id}-in 1s cubic-bezier(.16,1,.3,1) both; }
    .${id}-d2 { animation-delay: .18s; } .${id}-d3 { animation-delay: .4s; }
    .${id}-draw { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: ${id}-draw 1.8s cubic-bezier(.65,0,.35,1) .45s forwards; }
    @keyframes ${id}-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes ${id}-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .${id}-in { animation: none; } .${id}-draw { animation: none; stroke-dashoffset: 0; } .${id}-m { display: none; } }
  </style>
  <g class="${id}-in">
    <text class="${id}-mono" x="40" y="34" font-size="12.5" letter-spacing="3" fill="${C.violet}"><tspan fill="${C.cyan}">${num}</tspan>   ${esc(label)}</text>
  </g>
  <g class="${id}-in ${id}-d2">
    <text class="${id}-serif" x="38" y="84" font-size="44" font-weight="300" letter-spacing="-1" fill="${C.ivory}">${esc(lead)} <tspan font-style="italic" fill="url(#${id}-sheen)">${esc(accentWord)}</tspan></text>
  </g>
  <g class="${id}-in ${id}-d3">
    <text class="${id}-mono" x="1160" y="34" text-anchor="end" font-size="11.5" letter-spacing="2.4" fill="${C.muted}">${esc(rightTag)}</text>
  </g>
  <path class="${id}-draw" d="M40 106 H1160" stroke="url(#${id}-line)" stroke-width="1"/>
  <circle class="${id}-m" cx="40" cy="106" r="7" fill="url(#${id}-pulse)" opacity="0">
    <animate attributeName="cx" values="40;1160" dur="6s" begin="2.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"/>
    <animate attributeName="opacity" values="0;1;0" keyTimes="0;.15;1" dur="6s" begin="2.2s" repeatCount="indefinite"/>
  </circle>
</svg>
`;
}

/* ------------------------------------------------------------------ ABOUT */
function buildAbout() {
  const lines = [
    ["$", "whoami", true],
    ["→", "Ravnoor Kaur · Aspiring Software Developer · AI & ML Undergrad", false],
    ["$", "cat education.txt", true],
    ["→", `B.Tech CSE (AI & ML) · Lovely Professional University · ${PROFILE.cgpa} CGPA`, false],
    ["$", "cat experience.txt", true],
    ["→", "Times of India (Jun 2025 – Jul 2026) · Uplyx Solutions (Jun 2026)", false],
    ["$", "ls ./shipped", true],
    ["→", "nyaya-sahayak  portfolio  webdev-progress-log  leetcode-dsa", false],
    ["$", "echo $PRINCIPLE", true],
    ["→", "practical problem-solving · grounded AI · clean full-stack UI", false],
  ];

  const clips = lines
    .map(([, text, isCmd], i) => {
      const delay = (0.55 + i * 0.65).toFixed(2);
      const dur = isCmd ? Math.max(0.38, text.length * 0.032).toFixed(2) : "0.50";
      const steps = isCmd ? Math.max(4, text.length) : 1;
      const w = Math.min(720, Math.ceil(text.length * 8.4 + 42));
      return `<clipPath id="ab-c${i}"><rect class="ab-type" x="68" y="${112 + i * 25}" width="${w}" height="22" style="animation-delay:${delay}s;animation-duration:${dur}s;animation-timing-function:steps(${steps})"/></clipPath>`;
    })
    .join("\n    ");

  const rows = lines
    .map(([sig, text, isCmd], i) => {
      const y = 128 + i * 25;
      const sc = isCmd ? C.cyan : C.violet;
      const tc = isCmd ? C.ivory : C.muted;
      return `<g clip-path="url(#ab-c${i})"><text x="72" y="${y}" fill="${sc}">${sig}</text><text x="94" y="${y}" fill="${tc}">${esc(text)}</text></g>`;
    })
    .join("\n      ");

  const cards = [
    ["PRIMARY STACK", "Python & C++", "DSA practice · Cisco certified", "1.1s"],
    ["WHERE AI LIVES", "RAG & LLMs", "ChromaDB · Gemini · Groq · FastAPI", "1.55s"],
    ["DRAWN TO", "Full-Stack Web", "React · Node.js · Express · SQL", "2.0s"],
  ];

  const cardsSvg = cards
    .map(
      ([kicker, title, sub, delay], i) => `
  <g class="ab-card" style="animation-delay:${delay}"><g transform="translate(836 ${70 + i * 104})">
    <rect width="324" height="88" rx="14" fill="${C.bg0}" stroke="${C.cyan}" stroke-opacity=".26"/>
    <rect x="0" y="0" width="3" height="88" rx="1.5" fill="${i === 1 ? C.violet : C.cyan}"/>
    <text class="ab-mono" x="22" y="26" font-size="11" letter-spacing="2" fill="${i === 1 ? C.violet : C.cyan}">${esc(kicker)}</text>
    <text class="ab-serif" x="22" y="58" font-size="27" font-weight="300" fill="${C.ivory}">${esc(title)}</text>
    <text class="ab-sans" x="22" y="78" font-size="12.5" fill="${C.muted}">${esc(sub)}</text>
  </g></g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" width="1200" height="420" role="img" aria-labelledby="ab-t ab-d">
  <title id="ab-t">About Ravnoor Kaur</title>
  <desc id="ab-d">Aspiring Software Developer and B.Tech CSE (AI &amp; ML) undergraduate at Lovely Professional University (${PROFILE.cgpa} CGPA). Interned at Times of India (Jun 2025 – Jul 2026) and Uplyx Solutions (Jun 2026). Shipped Nyaya Sahayak, Ravnoor Portfolio, WebDev Progress Log, and LeetCode DSA Solutions.</desc>
  <defs>
    <linearGradient id="ab-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="ab-glow" cx="80%" cy="20%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".62"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <pattern id="ab-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="${C.ivory}" opacity=".022"/></pattern>
    ${clips}
  </defs>
  <style>
    .ab-serif { font-family: ${SERIF}; }
    .ab-mono { font-family: ${MONO}; }
    .ab-sans { font-family: ${SANS}; }
    .ab-type { transform-box: fill-box; transform-origin: left center; animation-name: ab-type; animation-fill-mode: both; }
    .ab-card { animation: ab-in 1s cubic-bezier(.16,1,.3,1) both; }
    .ab-fade { animation: ab-fade 1s ease both; }
    @keyframes ab-type { 0% { transform: scaleX(0); } 85%, 100% { transform: scaleX(1); } }
    @keyframes ab-in { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: none; } }
    @keyframes ab-fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .ab-type, .ab-card, .ab-fade { animation: none; } }
  </style>
  <rect width="1200" height="420" rx="20" fill="url(#ab-bg)"/>
  <rect width="1200" height="420" rx="20" fill="url(#ab-glow)"/>
  <rect x=".5" y=".5" width="1199" height="419" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".18"/>

  <!-- Terminal window -->
  <g class="ab-fade">
    <rect x="40" y="40" width="760" height="340" rx="14" fill="${C.bg1}" stroke="${C.cyan}" stroke-opacity=".28"/>
    <rect x="40" y="40" width="760" height="340" rx="14" fill="url(#ab-scan)"/>
    <path d="M40 54 a14 14 0 0 1 14 -14 H786 a14 14 0 0 1 14 14 V76 H40 Z" fill="${C.bg0}"/>
    <line x1="40" y1="76" x2="800" y2="76" stroke="${C.cyan}" stroke-opacity=".2"/>
    <circle cx="62" cy="58" r="5" fill="${C.cyan}"/><circle cx="80" cy="58" r="5" fill="${C.violet}"/><circle cx="98" cy="58" r="5" fill="${C.violetDeep}"/>
    <text class="ab-mono" x="420" y="62" text-anchor="middle" font-size="11.5" letter-spacing="1.5" fill="${C.muted}">ravnoor@portfolio: ~</text>
  </g>
  <g class="ab-mono" font-size="13.5">
      ${rows}
  </g>
  <rect x="72" y="364" width="8" height="14" fill="${C.cyanSoft}" class="ab-fade" style="animation-delay:7.4s">
    <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
  ${cardsSvg}
</svg>
`;
}

/* ------------------------------------------------------------ RECOGNITION */
function buildAchievements() {
  const scores = [
    ["UNIVERSITY", PROFILE.cgpa, "CGPA · B.Tech AI & ML"],
    ["CLASS XII", PROFILE.classXII, "CBSE Senior Secondary"],
    ["CLASS X", PROFILE.classX, "CBSE Board Exam"],
    ["LEETCODE", `${lcTotal}`, `${PROFILE.leetcode.easy}E · ${PROFILE.leetcode.medium}M · ${PROFILE.leetcode.hard}H (C++)`],
    ["CREDENTIALS", PROFILE.certifications, "verified certificates"],
  ];

  const scoresSvg = scores
    .map(
      ([kicker, val, sub], i) => `
    <g transform="translate(${36 + i * 230} 300)">
      <circle cx="0" cy="0" r="3.5" fill="${i % 2 === 0 ? C.cyan : C.violet}"/>
      <text class="ach-mono" y="34" font-size="11.5" letter-spacing="2" fill="${C.cyan}">${esc(kicker)}</text>
      <text class="ach-serif" y="78" font-size="40" font-weight="300" fill="${C.ivory}">${esc(val)}</text>
      <text y="102" font-size="13" fill="${C.muted}">${esc(sub)}</text>
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 430" width="1200" height="430" role="img" aria-labelledby="ach-title ach-desc">
  <title id="ach-title">Recognition &amp; Experience</title>
  <desc id="ach-desc">Code-E-Haunt 3.0 National-Level Inter-University Hackathon (CodingBlocks LPU, March 2026). Times of India Community Development Intern (Jun 2025 – Jul 2026): 250+ students across 2 government schools. Uplyx Solutions AI/ML Intern (Jun 2026). CGPA ${PROFILE.cgpa}, Class XII ${PROFILE.classXII}, Class X ${PROFILE.classX}, ${lcTotal} LeetCode C++ solutions, ${PROFILE.certifications} certifications.</desc>

  <defs>
    <linearGradient id="ach-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/>
    </linearGradient>
    <radialGradient id="ach-glow-a" cx="85%" cy="0%" r="90%">
      <stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".85"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ach-glow-b" cx="90%" cy="0%" r="90%">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity=".28"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ach-hair" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.violet}" stop-opacity="0"/><stop offset=".4" stop-color="${C.violet}"/><stop offset=".6" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ach-outline" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.cyanSoft}" stop-opacity=".42"/><stop offset="1" stop-color="${C.cyanSoft}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ach-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.ivory}" stop-opacity="0"/><stop offset=".5" stop-color="${C.ivory}" stop-opacity=".08"/><stop offset="1" stop-color="${C.ivory}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="ach-clip-a"><rect x="0" y="0" width="700" height="250" rx="16"/></clipPath>
    <clipPath id="ach-clip-b"><rect x="0" y="0" width="476" height="250" rx="16"/></clipPath>
    <linearGradient id="ach-trace" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.ivory}"/><stop offset=".45" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <style>
    .ach-serif { font-family: ${SERIF}; }
    .ach-mono { font-family: ${MONO}; }
    .ach-sans { font-family: ${SANS}; }
    .ach-in { animation: ach-in 1.1s cubic-bezier(.16,1,.3,1) both; }
    .a1 { animation-delay: .1s; } .a2 { animation-delay: .32s; } .a3 { animation-delay: .55s; }
    .ach-draw { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: ach-draw 2.4s cubic-bezier(.65,0,.35,1) .7s forwards; }
    .ach-trace-a { stroke-dasharray: 340 1900; stroke-dashoffset: 2240; animation: ach-trace-a 6s linear infinite; }
    .ach-trace-b { stroke-dasharray: 260 1452; stroke-dashoffset: 1712; animation: ach-trace-b 6s linear -3s infinite; }
    @keyframes ach-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes ach-draw { to { stroke-dashoffset: 0; } }
    @keyframes ach-trace-a { to { stroke-dashoffset: 0; } }
    @keyframes ach-trace-b { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .ach-in { animation: none; }
      .ach-draw { animation: none; stroke-dashoffset: 0; }
      .ach-trace-a, .ach-trace-b { display: none; }
    }
  </style>

  <rect width="1200" height="430" rx="20" fill="url(#ach-bg)"/>
  <rect x=".5" y=".5" width="1199" height="429" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".18"/>

  <!-- Card A: Times of India Community Dev Internship -->
  <g class="ach-in a1"><g transform="translate(24 24)">
    <g clip-path="url(#ach-clip-a)">
      <rect width="700" height="250" fill="${C.bg0}"/>
      <rect width="700" height="250" fill="url(#ach-glow-a)"/>
      <text class="ach-serif" x="680" y="124" text-anchor="end" font-size="136" font-weight="300" letter-spacing="-6" fill="url(#ach-outline)">250+</text>
      <rect x="-300" y="0" width="260" height="250" fill="url(#ach-sheen)" transform="skewX(-18)">
        <animate attributeName="x" values="-300;900;900" keyTimes="0;.35;1" dur="9s" begin="2s" repeatCount="indefinite"/>
      </rect>
    </g>
    <rect x=".5" y=".5" width="699" height="249" rx="15.5" fill="none" stroke="${C.violet}" stroke-opacity=".4"/>
    <rect class="ach-trace-a" x=".5" y=".5" width="699" height="249" rx="15.5" fill="none" stroke="url(#ach-trace)" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="40" y="0" width="300" height="1" fill="url(#ach-hair)"/>
    <text class="ach-mono" x="36" y="152" font-size="12" letter-spacing="2.4" fill="${C.cyan}">TIMES OF INDIA · TIMES FOUNDATION · 2025 – 2026</text>
    <text class="ach-serif" x="34" y="202" font-size="42" font-weight="300" letter-spacing="-1" fill="${C.ivory}">Community Dev Intern</text>
    <text class="ach-sans" x="36" y="230" font-size="14" fill="${C.muted}">2 govt schools · 250+ students in Critical Thinking Championship</text>
  </g></g>

  <!-- Card B: Uplyx AI/ML Internship + Code-E-Haunt 3.0 -->
  <g class="ach-in a2"><g transform="translate(700 24)">
    <g transform="translate(24 0)">
      <g clip-path="url(#ach-clip-b)">
        <rect width="476" height="250" fill="${C.bg0}"/>
        <rect width="476" height="250" fill="url(#ach-glow-b)"/>
        <text class="ach-serif" x="466" y="128" text-anchor="end" font-size="148" font-style="italic" font-weight="300" letter-spacing="-6" fill="none" stroke="${C.cyan}" stroke-opacity=".26">3.0</text>
      </g>
      <rect x=".5" y=".5" width="475" height="249" rx="15.5" fill="none" stroke="${C.cyan}" stroke-opacity=".32"/>
      <rect class="ach-trace-b" x=".5" y=".5" width="475" height="249" rx="15.5" fill="none" stroke="url(#ach-trace)" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="40" y="0" width="220" height="1" fill="url(#ach-hair)"/>
      <text class="ach-mono" x="32" y="152" font-size="11.5" letter-spacing="2.2" fill="${C.violet}">UPLYX · CODINGBLOCKS LPU · 2026</text>
      <text class="ach-serif" x="30" y="202" font-size="38" font-weight="300" letter-spacing="-1" fill="${C.ivory}">ML Intern &amp; Hackathons</text>
      <text class="ach-sans" x="32" y="230" font-size="14" fill="${C.muted}">Uplyx AI/ML training · Code-E-Haunt 3.0 National</text>
    </g>
  </g></g>

  <path class="ach-draw" d="M24 300 H1176" stroke="${C.cyan}" stroke-opacity=".32"/>
  <g class="ach-in a3 ach-sans" font-size="13" fill="${C.muted}">${scoresSvg}
  </g>
</svg>
`;
}

/* --------------------------------------------------------------- PROJECTS */
function renderChips(chips, idPrefix, startX = 56, y = 314) {
  let x = startX;
  return chips
    .map((label, i) => {
      const w = chipWidth(label, 11.5, 14);
      const delay = (0.95 + i * 0.1).toFixed(2);
      const cx = x + w / 2;
      const svg = `<g class="${idPrefix}-chip" style="animation-delay:${delay}s"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-opacity=".36"/><text class="${idPrefix}-mono" x="${cx}" y="${y + 17}" text-anchor="middle" font-size="11.5" fill="${C.cyanSoft}">${esc(label)}</text></g>`;
      x += w + 8;
      return svg;
    })
    .join("");
}

function buildProjectCard(p) {
  const { id, kicker, title, tagline, built, metrics, chips, rightVisual, bar } = p;
  const metricsSvg = metrics
    .map(
      ([val, label], i) =>
        `<g transform="translate(${56 + i * 205} 266)"><text class="${id}-serif" font-size="34" font-weight="300" fill="${C.ivory}">${esc(val)}</text><text class="${id}-sans" y="24" font-size="12.5" fill="${C.muted}">${esc(label)}</text></g>`
    )
    .join("\n    ");

  // Optional evenly-spaced stacked breakdown bar (computed from structured data)
  let barSvg = "";
  if (bar) {
    const total = bar.reduce((s, seg) => s + seg.count, 0);
    const barW = 360;
    const gap = 3;
    const usable = barW - gap * (bar.length - 1);
    let bx = 0;
    const rects = bar
      .map((seg, i) => {
        const isLast = i === bar.length - 1;
        const w = isLast ? barW - bx : Math.max(10, Math.round((seg.count / total) * usable));
        const r = `<rect x="${bx}" y="0" width="${w}" height="8" rx="4" fill="${seg.color}"/>`;
        bx += w + gap;
        return r;
      })
      .join("");
    const legend = bar.map((s) => `${s.count}${s.short}`).join(" · ");
    barSvg = `
      <g transform="translate(56 296)">
        ${rects}
        <text class="${id}-mono" x="${barW + 14}" y="8" font-size="11.5" fill="${C.muted}">${esc(legend)}</text>
      </g>`;
  }

  const chipY = bar ? 320 : 314;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 370" width="1200" height="370" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${esc(title)}: ${esc(tagline)}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="82%" cy="30%" r="55%">
      <stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".72"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M28 0H0V28" fill="none" stroke="${C.cyan}" stroke-opacity=".07"/>
    </pattern>
    <filter id="${id}-glowf" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="${id}-clip"><rect width="1200" height="370" rx="18"/></clipPath>
    <linearGradient id="${id}-trace" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.ivory}"/><stop offset=".45" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .${id}-serif { font-family: ${SERIF}; }
    .${id}-mono { font-family: ${MONO}; }
    .${id}-sans { font-family: ${SANS}; }
    .${id}-in { animation: ${id}-in 1.1s cubic-bezier(.16,1,.3,1) both; }
    .${id}-d1 { animation-delay: .12s; } .${id}-d2 { animation-delay: .36s; }
    .${id}-chip { animation: ${id}-chip .65s cubic-bezier(.34,1.56,.64,1) both; }
    .${id}-draw { stroke-dasharray: 640; stroke-dashoffset: 640; animation: ${id}-draw 1.8s cubic-bezier(.65,0,.35,1) .45s forwards; }
    .${id}-trace { stroke-dasharray: 564 3136; stroke-dashoffset: 3700; animation: ${id}-trace 7s linear infinite; }
    @keyframes ${id}-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes ${id}-chip { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes ${id}-draw { to { stroke-dashoffset: 0; } }
    @keyframes ${id}-trace { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .${id}-in, .${id}-chip { animation: none; }
      .${id}-draw { animation: none; stroke-dashoffset: 0; }
      .${id}-trace, .${id}-motion { display: none; }
    }
  </style>
  <g clip-path="url(#${id}-clip)">
    <rect width="1200" height="370" fill="url(#${id}-bg)"/>
    <rect x="720" width="480" height="370" fill="url(#${id}-grid)"/>
    <rect width="1200" height="370" fill="url(#${id}-glow)"/>
    <g class="${id}-in ${id}-d1">
      <text class="${id}-mono" x="56" y="60" font-size="12" letter-spacing="2.6" fill="${C.cyan}">${esc(kicker)}</text>
      <text class="${id}-serif" x="54" y="122" font-size="50" font-weight="300" letter-spacing="-1.4" fill="${C.ivory}">${esc(title)}</text>
      <text class="${id}-sans" x="56" y="162" font-size="16.5" fill="${C.muted}">${esc(tagline)}</text>
      <text class="${id}-mono" x="56" y="196" font-size="12" fill="${C.cyanSoft}"><tspan fill="${C.violet}">BUILT ›</tspan> ${esc(built)}</text>
      <line class="${id}-draw" x1="56" y1="222" x2="680" y2="222" stroke="${C.cyan}" stroke-opacity=".28"/>
    ${metricsSvg}
      ${barSvg}
      ${renderChips(chips, id, 56, chipY)}
    </g>
    <g class="${id}-in ${id}-d2">${rightVisual}</g>
    <rect x=".5" y=".5" width="1199" height="369" rx="17.5" fill="none" stroke="${C.cyan}" stroke-opacity=".22"/>
    <rect class="${id}-trace" x=".5" y=".5" width="1199" height="369" rx="17.5" fill="none" stroke="url(#${id}-trace)" stroke-width="1.6" stroke-linecap="round"/>
  </g>
</svg>
`;
}

const PROJECTS = [
  {
    file: "project-nyaya-sahayak.svg",
    id: "p1",
    kicker: "01 · AI / ML · LEGALTECH · FLAGSHIP",
    title: "Nyaya Sahayak",
    tagline: "Grounded multilingual AI legal assistant for India's statutory framework.",
    built: "RAG citations, bail calculator & risk scanner across 13 Indian languages",
    metrics: [
      ["13", "Indian languages (incl. RTL)"],
      ["RAG", "grounded statutory citations"],
      ["Live", "deployed on Vercel & Docker"],
    ],
    chips: ["React", "FastAPI", "ChromaDB", "Gemini", "Groq", "Docker"],
    rightVisual: `<g transform="translate(0 35)">
      <g transform="translate(860 46)">
        <rect x="-40" y="22" width="150" height="196" rx="10" fill="${C.bgDeep}" stroke="${C.violet}" stroke-opacity=".28" transform="rotate(-9 35 120)"/>
        <rect x="-10" y="14" width="150" height="196" rx="10" fill="${C.panelSoft}" stroke="${C.cyan}" stroke-opacity=".3" transform="rotate(-3 65 112)"/>
        <g transform="rotate(4 120 110)">
          <rect x="44" y="8" width="150" height="200" rx="10" fill="#131B36" stroke="${C.cyan}" stroke-opacity=".5"/>
          <g fill="${C.ivory}" fill-opacity=".16">
            <rect x="64" y="34" width="110" height="5" rx="2.5"/><rect x="64" y="52" width="90" height="5" rx="2.5"/>
            <rect x="64" y="88" width="110" height="5" rx="2.5"/><rect x="64" y="124" width="100" height="5" rx="2.5"/>
            <rect x="64" y="160" width="110" height="5" rx="2.5"/><rect x="64" y="178" width="70" height="5" rx="2.5"/>
          </g>
          <rect x="64" y="70" width="104" height="5" rx="2.5" fill="${C.cyan}" filter="url(#p1-glowf)"/>
          <rect x="64" y="142" width="78" height="5" rx="2.5" fill="${C.violet}" filter="url(#p1-glowf)"/>
          <rect class="p1-motion" x="46" y="10" width="146" height="40" fill="${C.cyan}" fill-opacity=".09">
            <animate attributeName="y" values="10;166;10" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
          </rect>
        </g>
        <g transform="translate(108 170)">
          <rect width="206" height="54" rx="10" fill="${C.bg0}" fill-opacity=".94" stroke="${C.cyan}" stroke-opacity=".4"/>
          <text class="p1-mono" x="14" y="22" font-size="11" fill="${C.ivory}">Q · BNS bail eligibility?</text>
          <text class="p1-mono" x="14" y="40" font-size="11" fill="${C.cyanSoft}">A · cited from statute</text>
        </g>
      </g>
    </g>`,
  },
  {
    file: "project-portfolio.svg",
    id: "p2",
    kicker: "02 · FRONTEND · PORTFOLIO · 2026",
    title: "Ravnoor Portfolio",
    tagline: "Responsive developer portfolio showcasing work, credentials, and live activity.",
    built: "editorial dark UI, interactive heatmap, printable resume & SEO metadata",
    metrics: [
      ["0 deps", "pure HTML5, CSS3 & Vanilla JS"],
      ["Fast", "deployed globally on Vercel"],
      ["100%", "responsive & accessible"],
    ],
    chips: ["HTML5", "CSS3", "Vanilla JS", "Vercel"],
    rightVisual: `<g transform="translate(808 68)">
      <rect width="332" height="232" rx="14" fill="${C.bg0}" stroke="${C.cyan}" stroke-opacity=".38"/>
      <path d="M0 14 a14 14 0 0 1 14 -14 H318 a14 14 0 0 1 14 14 V34 H0 Z" fill="${C.panelSoft}"/>
      <circle cx="20" cy="17" r="4" fill="${C.hard}" fill-opacity=".8"/>
      <circle cx="36" cy="17" r="4" fill="${C.med}" fill-opacity=".8"/>
      <circle cx="52" cy="17" r="4" fill="${C.easy}" fill-opacity=".8"/>
      <rect x="78" y="9" width="186" height="16" rx="8" fill="${C.bg1}"/>
      <text class="p2-mono" x="171" y="20.5" text-anchor="middle" font-size="9.5" fill="${C.muted}">ravnoor-portfolio.vercel.app</text>
      <!-- Mini hero preview -->
      <rect x="22" y="54" width="144" height="12" rx="4" fill="${C.ivory}" fill-opacity=".85"/>
      <rect x="22" y="74" width="108" height="12" rx="4" fill="${C.cyan}" fill-opacity=".85"/>
      <rect x="22" y="98" width="166" height="6" rx="3" fill="${C.muted}" fill-opacity=".4"/>
      <rect x="22" y="112" width="136" height="6" rx="3" fill="${C.muted}" fill-opacity=".3"/>
      <rect x="22" y="132" width="76" height="22" rx="11" fill="${C.violet}" fill-opacity=".85"/>
      <rect x="216" y="54" width="94" height="104" rx="12" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-opacity=".35"/>
      <circle cx="263" cy="92" r="18" fill="${C.cyan}" fill-opacity=".22"/>
      <rect x="22" y="176" width="90" height="36" rx="8" fill="${C.bgDeep}" stroke="${C.violet}" stroke-opacity=".3"/>
      <rect x="121" y="176" width="90" height="36" rx="8" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-opacity=".3"/>
      <rect x="220" y="176" width="90" height="36" rx="8" fill="${C.bgDeep}" stroke="${C.violet}" stroke-opacity=".3"/>
      <rect class="p2-motion" x="22" y="132" width="76" height="22" rx="11" fill="${C.ivory}" fill-opacity="0">
        <animate attributeName="fill-opacity" values="0;.22;0" dur="3s" repeatCount="indefinite"/>
      </rect>
    </g>`,
  },
  {
    file: "project-webdev-progress.svg",
    id: "p3",
    kicker: "03 · FULL-STACK · ARCHIVE · 2026",
    title: "WebDev Progress Log",
    tagline: "Chronological 18-module workspace tracking full-stack engineering fundamentals.",
    built: "Spotify Clone, Simon Says, REST APIs, EJS templating & SQL databases",
    metrics: [
      ["18", "structured hands-on modules"],
      ["MVC", "Node.js, Express & EJS"],
      ["SQL", "relational queries & schemas"],
    ],
    chips: ["HTML/CSS", "JavaScript", "Node.js", "Express", "EJS", "SQL"],
    rightVisual: `<g transform="translate(812 72)">
      <rect width="328" height="226" rx="14" fill="${C.bg0}" stroke="${C.violet}" stroke-opacity=".4"/>
      <line x1="28" y1="36" x2="28" y2="196" stroke="${C.cyan}" stroke-opacity=".3" stroke-width="1.5"/>
      <g transform="translate(28 48)">
        <circle r="6" fill="${C.cyan}"/><text class="p3-mono" x="20" y="4" font-size="11.5" fill="${C.ivory}">01–06 · HTML, CSS &amp; UI Clones</text>
        <rect x="20" y="14" width="230" height="4" rx="2" fill="${C.cyan}" fill-opacity=".35"/>
      </g>
      <g transform="translate(28 102)">
        <circle r="6" fill="${C.violet}"/><text class="p3-mono" x="20" y="4" font-size="11.5" fill="${C.ivory}">07–12 · JS, DOM &amp; Simon Says</text>
        <rect x="20" y="14" width="196" height="4" rx="2" fill="${C.violet}" fill-opacity=".45"/>
      </g>
      <g transform="translate(28 156)">
        <circle r="6" fill="${C.cyanSoft}"/><text class="p3-mono" x="20" y="4" font-size="11.5" fill="${C.ivory}">13–18 · Node, Express, EJS &amp; SQL</text>
        <rect x="20" y="14" width="248" height="4" rx="2" fill="${C.cyanSoft}" fill-opacity=".4"/>
      </g>
      <circle class="p3-motion" cx="28" cy="48" r="9" fill="none" stroke="${C.cyan}" stroke-opacity=".7">
        <animate attributeName="cy" values="48;102;156;48" dur="6s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values=".9;.4;.9" dur="2s" repeatCount="indefinite"/>
      </circle>
    </g>`,
  },
  {
    file: "project-leetcode-dsa.svg",
    id: "p4",
    kicker: "04 · C++ · ALGORITHMS · AUTO-SYNCED",
    title: "LeetCode DSA Solutions",
    tagline: "Curated C++ solutions auto-synced via LeetHub with clean problem breakdowns.",
    built: "arrays, linked lists, trees, binary search, stacks & histograms",
    metrics: [
      [`${lcTotal}`, "total problems solved"],
      [`${PROFILE.leetcode.easy}`, "Easy problems"],
      [`${PROFILE.leetcode.medium + PROFILE.leetcode.hard}`, "Medium & Hard"],
    ],
    bar: [
      { count: PROFILE.leetcode.easy, short: "E", color: C.easy },
      { count: PROFILE.leetcode.medium, short: "M", color: C.med },
      { count: PROFILE.leetcode.hard, short: "H", color: C.hard },
    ],
    chips: ["C++", "Data Structures", "Algorithms", "LeetHub"],
    rightVisual: `<g transform="translate(828 74)">
      <rect width="308" height="222" rx="14" fill="${C.bg0}" stroke="${C.cyan}" stroke-opacity=".35"/>
      <!-- Stylized binary tree / histogram motif -->
      <g stroke="${C.violet}" stroke-opacity=".48" stroke-width="1.5">
        <line x1="154" y1="54" x2="96" y2="108"/>
        <line x1="154" y1="54" x2="212" y2="108"/>
        <line x1="96" y1="108" x2="62" y2="162"/>
        <line x1="96" y1="108" x2="130" y2="162"/>
        <line x1="212" y1="108" x2="178" y2="162"/>
        <line x1="212" y1="108" x2="246" y2="162"/>
      </g>
      <circle cx="154" cy="54" r="14" fill="${C.bgDeep}" stroke="${C.cyan}" stroke-width="1.8"/>
      <text class="p4-mono" x="154" y="58" text-anchor="middle" font-size="11" fill="${C.ivory}">O</text>
      <circle cx="96" cy="108" r="12" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.6"/>
      <circle cx="212" cy="108" r="12" fill="${C.bgDeep}" stroke="${C.med}" stroke-width="1.6"/>
      <circle cx="62" cy="162" r="10" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.4"/>
      <circle cx="130" cy="162" r="10" fill="${C.bgDeep}" stroke="${C.easy}" stroke-width="1.4"/>
      <circle cx="178" cy="162" r="10" fill="${C.bgDeep}" stroke="${C.med}" stroke-width="1.4"/>
      <circle cx="246" cy="162" r="10" fill="${C.bgDeep}" stroke="${C.hard}" stroke-width="1.6" filter="url(#p4-glowf)"/>
      <text class="p4-mono" x="154" y="198" text-anchor="middle" font-size="11" letter-spacing="1.4" fill="${C.muted}">AUTO-SYNCED · LEETHUB · C++</text>
    </g>`,
  },
];

/* ---------------------------------------------------------- CONSTELLATION */
function buildTechConstellation() {
  const panels = [
    { x: 32, y: 32, num: "01  LANGUAGES", l1: "Python", l1tag: "AI & ML", l2: "C++", l3: "C  ·  JavaScript", delay: "0.05s", td: "0.00s" },
    { x: 420, y: 32, num: "02  AI · ML · RAG", l1: "ChromaDB · RAG", l2: "Gemini  ·  Groq", l3: "NumPy · Pandas · Scikit-learn", delay: "0.2s", td: "-1.15s" },
    { x: 808, y: 32, num: "03  FRONTEND", l1: "React  ·  Next.js", l2: "Tailwind CSS", l3: "HTML5  ·  CSS3", delay: "0.35s", td: "-2.30s" },
    { x: 32, y: 268, num: "04  BACKEND & APIS", l1: "FastAPI  ·  Node.js", l2: "Express  ·  REST APIs", l3: "EJS Templating", delay: "0.5s", td: "-3.45s" },
    { x: 420, y: 268, num: "05  DATABASES & CLOUD", l1: "PostgreSQL · MongoDB", l2: "MySQL  ·  Docker", l3: "Vercel  ·  Netlify", delay: "0.65s", td: "-4.60s" },
    { x: 808, y: 268, num: "06  TOOLS & FUNDAMENTALS", l1: "Git  ·  GitHub  ·  LeetHub", l2: "DSA  ·  OOP  ·  DBMS", l3: "VS Code  ·  Terminal", delay: "0.8s", td: "-5.75s" },
  ];

  const panelsSvg = panels
    .map(
      (p) => `
  <g class="tc-panel" style="animation-delay:${p.delay}"><g transform="translate(${p.x} ${p.y})">
    <rect width="360" height="200" rx="14" fill="${C.bg0}" fill-opacity=".88" stroke="${C.cyan}" stroke-opacity=".22"/>
    <rect class="tc-trace" style="animation-delay:${p.td}" width="360" height="200" rx="14" fill="none" stroke="url(#tc-trace)" stroke-width="1.4" stroke-linecap="round"/>
    <text class="tc-mono" x="24" y="38" font-size="11.5" letter-spacing="2.2" fill="${C.cyan}">${esc(p.num)}</text>
    <text class="tc-serif" x="24" y="96" font-size="${p.l1.length > 18 ? 27 : 32}" font-weight="300" fill="${C.ivory}">${esc(p.l1)}${p.l1tag ? ` <tspan font-size="11" class="tc-mono" fill="${C.violet}" dy="-14">${esc(p.l1tag)}</tspan>` : ""}</text>
    <text class="tc-serif" x="24" y="138" font-size="25" font-weight="300" fill="${C.ivory}">${esc(p.l2)}</text>
    <text class="tc-serif" x="24" y="174" font-size="20" font-weight="300" fill="${C.muted}">${esc(p.l3)}</text>
  </g></g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" width="1200" height="500" role="img" aria-labelledby="tc-title tc-desc">
  <title id="tc-title">Tech stack</title>
  <desc id="tc-desc">Languages: Python, C++, C, JavaScript. AI/ML/RAG: ChromaDB, RAG, Gemini, Groq, NumPy, Pandas, Scikit-learn. Frontend: React, Next.js, Tailwind CSS, HTML5, CSS3. Backend: FastAPI, Node.js, Express, REST APIs, EJS. Databases &amp; Cloud: PostgreSQL, MongoDB, MySQL, Docker, Vercel, Netlify. Tools: Git, GitHub, LeetHub, VS Code, Terminal, DSA, OOP, DBMS.</desc>
  <defs>
    <linearGradient id="tc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="tc-glow" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".75"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <radialGradient id="tc-pulse"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
    <linearGradient id="tc-trace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".45" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
  </defs>
  <style>
    .tc-serif { font-family: ${SERIF}; }
    .tc-mono { font-family: ${MONO}; }
    .tc-panel { animation: tc-in 1s cubic-bezier(.16,1,.3,1) both; }
    .tc-web { stroke-dasharray: 1800; stroke-dashoffset: 1800; animation: tc-draw 2.6s cubic-bezier(.65,0,.35,1) .8s forwards; }
    .tc-trace { stroke-dasharray: 201 1120; stroke-dashoffset: 1321; animation: tc-trace 7s linear infinite; }
    @keyframes tc-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes tc-draw { to { stroke-dashoffset: 0; } }
    @keyframes tc-trace { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .tc-panel { animation: none; } .tc-web { animation: none; stroke-dashoffset: 0; } .tc-trace, .tc-m { display: none; } }
  </style>

  <rect width="1200" height="500" rx="20" fill="url(#tc-bg)"/>
  <rect width="1200" height="500" rx="20" fill="url(#tc-glow)"/>
  <rect x=".5" y=".5" width="1199" height="499" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".18"/>

  <path class="tc-web" d="M24 250 H1176 M406 24 V476 M794 24 V476" fill="none" stroke="${C.cyan}" stroke-opacity=".22"/>
  <circle class="tc-m" cx="0" cy="250" r="8" fill="url(#tc-pulse)" opacity="0">
    <animate attributeName="cx" values="24;1176" dur="9s" begin="2.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="9s" begin="2.8s" repeatCount="indefinite"/>
  </circle>
  <g fill="${C.bg1}" stroke="${C.cyan}">
    <rect x="400" y="244" width="12" height="12" transform="rotate(45 406 250)"/>
    <rect x="788" y="244" width="12" height="12" transform="rotate(45 794 250)"/>
  </g>
  ${panelsSvg}
</svg>
`;
}

/* ---------------------------------------------------------- CERTIFICATIONS */
function buildCertifications() {
  const tiles = [
    { issuer: "IBM", count: 3, lines: ["AI Fundamentals", "Generative AI in Action", "Make Generative AI Work for You"] },
    { issuer: "CISCO", count: 2, lines: ["C++ Essentials 1", "Python Essentials 1"] },
    { issuer: "TIMES FOUNDATION", count: 1, lines: ["Community Development", "Project Intern · Jul 2026"] },
    { issuer: "UPLYX SOLUTIONS", count: 1, lines: ["Industrial Program Training", "in Machine Learning · Jun 2026"] },
    { issuer: "INFOSYS", count: 1, lines: ["Introduction to", "Artificial Intelligence · Mar 2026"] },
    { issuer: "COURSERA", count: 1, lines: ["Python for Data Science,", "AI & Development · Jan 2026"] },
    { issuer: "TECH VEDA", count: 1, lines: ["Effective Time", "Management · Oct 2025"] },
    { issuer: "ACADEMICS", count: 0, lines: [`B.Tech CSE (AI & ML) · ${PROFILE.cgpa}`, `Class XII ${PROFILE.classXII} · Class X ${PROFILE.classX}`] },
  ];

  const tilesSvg = tiles
    .map((t, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 40 + col * 285;
      const y = 40 + row * 190;
      const dots = Array.from({ length: t.count }, (_, d) => `<circle cx="${238 - d * 11}" cy="31" r="3.5" fill="${C.cyan}"/>`).join("");
      const textLines = t.lines
        .map((ln, li) => `<text class="ce-sans" x="22" y="${88 + li * 23}" font-size="13.5" fill="${li === t.lines.length - 1 && t.lines.length > 1 ? C.cyanSoft : C.ivory}">${esc(ln)}</text>`)
        .join("");
      return `
  <g class="ce-tile" style="animation-delay:${(0.18 + i * 0.1).toFixed(2)}s"><g transform="translate(${x} ${y})">
    <rect width="265" height="170" rx="14" fill="${C.bg0}" stroke="${C.cyan}" stroke-opacity=".24"/>
    <rect width="265" height="170" rx="14" fill="none" stroke="url(#ce-edge)" stroke-width="1.2" class="ce-edge" style="animation-delay:${(1.8 + i * 0.35).toFixed(2)}s"/>
    <text class="ce-mono" x="22" y="36" font-size="11.5" letter-spacing="2" fill="${C.violet}">${esc(t.issuer)}</text>
    ${dots}
    <line x1="22" y1="54" x2="243" y2="54" stroke="${C.cyan}" stroke-opacity=".18"/>
    ${textLines}
  </g></g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" width="1200" height="420" role="img" aria-labelledby="ce-t ce-d">
  <title id="ce-t">Certifications &amp; Academics</title>
  <desc id="ce-d">10 verified credentials: IBM (Artificial Intelligence Fundamentals, Generative AI in Action, Make Generative AI Work for You), Cisco (C++ Essentials 1, Python Essentials 1), The Times Foundation (Community Development Project Intern), Uplyx Solutions (Industrial Program Training in Machine Learning), Infosys Springboard (Introduction to Artificial Intelligence), Coursera (Python for Data Science, AI &amp; Development), Tech Veda (Effective Time Management).</desc>
  <defs>
    <linearGradient id="ce-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
    <radialGradient id="ce-glow" cx="15%" cy="100%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".55"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <linearGradient id="ce-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
  </defs>
  <style>
    .ce-mono { font-family: ${MONO}; }
    .ce-sans { font-family: ${SANS}; }
    .ce-tile { animation: ce-in .95s cubic-bezier(.34,1.3,.64,1) both; }
    .ce-edge { stroke-dasharray: 870; stroke-dashoffset: 870; animation: ce-edge 6s cubic-bezier(.65,0,.35,1) infinite; }
    @keyframes ce-in { from { opacity: 0; transform: translateY(16px) scale(.97); } to { opacity: 1; transform: none; } }
    @keyframes ce-edge { 0% { stroke-dashoffset: 870; opacity: 1; } 40% { stroke-dashoffset: 0; opacity: 1; } 60%, 100% { stroke-dashoffset: 0; opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .ce-tile { animation: none; } .ce-edge { display: none; } }
  </style>
  <rect width="1200" height="420" rx="20" fill="url(#ce-bg)"/>
  <rect width="1200" height="420" rx="20" fill="url(#ce-glow)"/>
  <rect x=".5" y=".5" width="1199" height="419" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".18"/>
  ${tilesSvg}
</svg>
`;
}

/* ------------------------------------------------------------------ FOOTER */
function buildFooter() {
  const sparks = [
    [167, 109, 1.4, 5.9, 0.8],
    [216, 44, 1.5, 5.3, 0.3],
    [240, 53, 1.7, 6.0, 3.4],
    [374, 113, 1.2, 6.8, 4.2],
    [451, 108, 1.0, 7.3, 2.4],
    [697, 94, 1.7, 4.2, 1.2],
    [743, 83, 1.4, 7.4, 0.7],
    [915, 78, 1.5, 5.1, 3.5],
    [1012, 60, 1.3, 6.2, 1.6],
  ]
    .map(
      ([x, endY, r, dur, begin]) =>
        `<circle cx="${x}" cy="230" r="${r}"><animate attributeName="cy" values="232;${endY}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`
    )
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 230" width="1200" height="230" role="img" aria-labelledby="sig-title">
  <title id="sig-title">Ravnoor Kaur — Building technology through continuous learning and practical problem-solving.</title>
  <defs>
    <linearGradient id="sig-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/></linearGradient>
    <radialGradient id="sig-glow" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="${C.violetDeep}" stop-opacity=".75"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/></radialGradient>
    <linearGradient id="sig-line" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="1100" y2="0">
      <stop offset="0" stop-color="${C.violetDeep}" stop-opacity="0"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violetDeep}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .sig-serif { font-family: ${SERIF}; }
    .sig-mono { font-family: ${MONO}; }
    .sig-name {
      stroke: ${C.cyanSoft}; stroke-width: 1; fill: ${C.cyanSoft}; fill-opacity: 0;
      stroke-dasharray: 900; stroke-dashoffset: 900;
      animation: sig-write 3.4s cubic-bezier(.65,0,.35,1) .3s forwards;
    }
    .sig-rule { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: sig-draw 2.2s cubic-bezier(.65,0,.35,1) 1.5s forwards; }
    .sig-in { animation: sig-in 1.3s ease 2.4s both; }
    @keyframes sig-write { 70% { stroke-dashoffset: 0; fill-opacity: 0; } 100% { stroke-dashoffset: 0; fill-opacity: 1; } }
    @keyframes sig-draw { to { stroke-dashoffset: 0; } }
    @keyframes sig-in { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .sig-name { animation: none; stroke-dashoffset: 0; fill-opacity: 1; }
      .sig-rule { animation: none; stroke-dashoffset: 0; }
      .sig-in { animation: none; }
      .sig-sparks { display: none; }
    }
  </style>

  <rect width="1200" height="230" rx="20" fill="url(#sig-bg)"/>
  <rect width="1200" height="230" rx="20" fill="url(#sig-glow)"/>
  <rect x=".5" y=".5" width="1199" height="229" rx="19.5" fill="none" stroke="${C.cyan}" stroke-opacity=".16"/>

  <g class="sig-sparks" fill="${C.cyanSoft}" opacity=".9">
    ${sparks}
  </g>

  <text class="sig-serif sig-name" x="600" y="104" text-anchor="middle" font-size="76" font-style="italic" font-weight="300" letter-spacing="-1">Ravnoor</text>
  <path class="sig-rule" d="M100 134 H1100" stroke="url(#sig-line)" stroke-width="1"/>
  <circle cx="600" cy="134" r="3" fill="${C.ivory}" class="sig-in">
    <animate attributeName="r" values="3;5;3" dur="3.2s" repeatCount="indefinite"/>
  </circle>
  <g class="sig-in">
    <text class="sig-serif" x="600" y="176" text-anchor="middle" font-size="20" font-style="italic" fill="${C.ivory}">Building practical systems through continuous learning.</text>
    <text class="sig-mono" x="600" y="206" text-anchor="middle" font-size="11.5" letter-spacing="3" fill="${C.muted}">GROUNDED AI · FULL-STACK ENGINEERING · PUNJAB, INDIA</text>
  </g>
</svg>
`;
}

/* ------------------------------------------------------------------- RUN */
write("ravnoor-hero-portrait.svg", buildHero());
write("title-about.svg", buildTitle("ta", "01", "ABOUT", "WHO I AM", "Hello, I'm", "Ravnoor."));
write("title-recognition.svg", buildTitle("tr", "02", "RECOGNITION", "EXPERIENCE & METRICS", "Proof, on the", "record."));
write("title-work.svg", buildTitle("tw", "03", "SELECTED WORK", "SHIPPED PROJECTS", "Products, not", "assignments."));
write("title-toolkit.svg", buildTitle("tt", "04", "TOOLKIT", "LANGUAGES & STACK", "The tools I", "reach for."));
write("title-commits.svg", buildTitle("tc", "05", "COMMIT LOG", "PUBLIC ACTIVITY", "A year of", "building."));
write("title-certifications.svg", buildTitle("tce", "06", "CERTIFICATIONS", "10 VERIFIED", "Credentials,", "earned."));
write("title-connect.svg", buildTitle("tco", "07", "CONNECT", "OPEN TO INTERNSHIPS", "Let's build something", "impactful."));

write("about-intro.svg", buildAbout());
write("achievement-motif-v2.svg", buildAchievements());
for (const p of PROJECTS) {
  write(p.file, buildProjectCard(p));
}
write("tech-constellation-v2.svg", buildTechConstellation());
write("certifications.svg", buildCertifications());
write("footer-signature-v2.svg", buildFooter());

console.log(`Generated ${1 + 7 + 1 + 1 + PROJECTS.length + 1 + 1 + 1} editorial SVG assets in assets/.`);
