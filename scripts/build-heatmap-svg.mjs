#!/usr/bin/env node
/**
 * Renders dual-theme DARK GREEN contribution snake SVGs from
 * site/data/contributions.json:
 *   - assets/contribution-snake.svg (dark emerald theme, default)
 *   - assets/contribution-snake-light.svg (light forest green companion)
 *
 * Uses Playfair Display headings + JetBrains Mono / IBM Plex Mono labels with
 * larger readable typography, smart-paced connected snake via <mpath>, and a
 * pulsing highlight ring around the busiest day cell.
 */

import fs from "node:fs";
import path from "node:path";

const INPUT = process.env.INPUT_PATH || "site/data/contributions.json";
const OUT_DARK = process.env.OUTPUT_PATH || "assets/contribution-snake-purple-v2.svg";
const OUT_LIGHT = process.env.OUTPUT_LIGHT_PATH || "assets/contribution-snake-purple-v2-light.svg";

const W = 1200;
const H = 446;
const CELL = 15;
const GAP = 4;
const STEP = CELL + GAP;
const GRID_Y = 204;

const PALETTES = {
  dark: {
    bg0: "#120E28",
    bg1: "#070512",
    glow: "#5B21B6",
    glowOp: ".58",
    border: "#8B5CF6",
    borderOp: ".32",
    ink: "#F8FAFC",
    muted: "#A8B6C8",
    accent: "#22D3EE",
    accentSoft: "#67E8F9",
    subAccent: "#A78BFA",
    eye: "#052E16",
    levels: ["#1A1733", "#0E4429", "#006D32", "#26A641", "#39D353"],
    snake: ["#4ADE80", "#22C55E", "#16A34A", "#15803D"],
  },
  light: {
    bg0: "#FAF8FF",
    bg1: "#F3EFFE",
    glow: "#DDD6FE",
    glowOp: ".55",
    border: "#7C3AED",
    borderOp: ".26",
    ink: "#1E1B4B",
    muted: "#475569",
    accent: "#0891B2",
    accentSoft: "#6D28D9",
    subAccent: "#6D28D9",
    eye: "#FFFFFF",
    levels: ["#E9E5F5", "#9BE9A8", "#40C463", "#30A14E", "#216E39"],
    snake: ["#16A34A", "#22C55E", "#15803D", "#14532D"],
  },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DISPLAY = `"Playfair Display", Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif`;
const MONO = `"Space Mono", "JetBrains Mono", "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const fmt = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

if (!fs.existsSync(INPUT)) {
  console.warn(`No snapshot at ${INPUT}; keeping existing SVGs.`);
  process.exit(0);
}

const data = JSON.parse(fs.readFileSync(INPUT, "utf8"));
const days = (data.days || []).filter((d) => d && d.date);
if (days.length < 300) {
  console.warn(`Snapshot has only ${days.length} days; keeping existing SVGs.`);
  process.exit(0);
}

let total = 0, active = 0, run = 0, best = 0, bestEnd = -1, peakIdx = 0;
days.forEach((d, i) => {
  const count = d.count || 0;
  total += count;
  if (count > 0) {
    active += 1;
    if (++run > best) { best = run; bestEnd = i; }
    if (count > (days[peakIdx].count || 0)) peakIdx = i;
  } else {
    run = 0;
  }
});
const peak = days[peakIdx];
const bestStart = bestEnd - best + 1;
const first = toDate(days[0].date);
const last = toDate(days[days.length - 1].date);
const fetched = data.fetchedAt ? fmt(new Date(data.fetchedAt)) : fmt(last);

const offset = first.getUTCDay();
const weeksCount = Math.floor((days.length - 1 + offset) / 7) + 1;
const actualGridW = weeksCount * STEP - GAP;
const GRID_X = Math.round((W - actualGridW) / 2);

const pos = (i) => {
  const week = Math.floor((i + offset) / 7);
  const dow = (i + offset) % 7;
  return { week, dow, x: GRID_X + week * STEP, y: GRID_Y + dow * STEP };
};
const dayLabel = (d) => `${d.count || 0} contribution${(d.count || 0) === 1 ? "" : "s"} · ${fmt(toDate(d.date))}`;

const center = (week, dow) => [GRID_X + week * STEP + CELL / 2, GRID_Y + dow * STEP + CELL / 2];
const route = [];
const hasCommit = new Map();
days.forEach((d, i) => {
  const { week, dow } = pos(i);
  if ((d.count || 0) > 0) hasCommit.set(`${week}:${dow}`, true);
});
const routeActive = [];
for (let w = 0; w < weeksCount; w++) {
  for (let r = 0; r < 7; r++) {
    const dow = w % 2 === 0 ? r : 6 - r;
    route.push(center(w, dow));
    routeActive.push(Boolean(hasCommit.get(`${w}:${dow}`)));
  }
}
const [fx, fy] = route[0];
const [lx, ly] = route[route.length - 1];
route.unshift([fx, fy - STEP]);
routeActive.unshift(false);
route.push([lx + STEP, ly]);
routeActive.push(false);

const EMPTY_DT = 0.018;
const ACTIVE_DT = 0.095;
const SNAKE_BEGIN = 1.6;
const routeTimes = [0];
for (let i = 1; i < route.length; i++) {
  const dt = routeActive[i] || routeActive[i - 1] ? ACTIVE_DT : EMPTY_DT;
  routeTimes.push(routeTimes[i - 1] + dt);
}
const runTime = routeTimes[routeTimes.length - 1];
const loop = runTime + 2.8;
const routeD = "M" + route.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

const totalSteps = route.length - 1;
const kp = [];
const kt = [];
for (let i = 0; i < route.length; i++) {
  if (i === 0 || i === route.length - 1 || i % 7 === 0 || routeActive[i] !== routeActive[i - 1]) {
    kp.push((i / totalSteps).toFixed(4));
    kt.push((routeTimes[i] / loop).toFixed(4));
  }
}
kp.push("1");
kt.push("1");
const runFrac = (runTime / loop).toFixed(4);
const keyPointsStr = kp.join(";");
const keyTimesStr = kt.join(";");

const routeIndex = (i) => {
  const { week, dow } = pos(i);
  return week * 7 + (week % 2 === 0 ? dow : 6 - dow) + 1;
};

const labels = [];
let lastMonth = -1;
days.forEach((d, i) => {
  const m = toDate(d.date).getUTCMonth();
  if (m === lastMonth) return;
  lastMonth = m;
  labels.push({ col: Math.floor((i + offset) / 7), text: MONTHS[m] });
});
if (labels.length > 1 && labels[1].col - labels[0].col < 3) labels.shift();
const monthSvg = labels
  .map(({ col, text }) => `<text x="${GRID_X + col * STEP}" y="${GRID_Y - 14}">${text}</text>`)
  .join("");

function renderTheme(mode) {
  const P = PALETTES[mode];
  const uid = `hm-${mode}`;

  const cellsSvg = days
    .map((d, i) => {
      const { week, dow, x, y } = pos(i);
      const delay = (0.24 + (week + dow * 1.4) * 0.014).toFixed(3);
      const lvl = Math.min(4, Math.max(0, d.level || 0));
      const glow = lvl === 4 ? ` filter="url(#${uid}-glow)"` : "";
      const color = P.levels[lvl];
      const tEat = routeTimes[routeIndex(i)] / loop;
      const tRegrow = Math.min(0.999, tEat + 0.08);
      const eat = (d.count || 0) > 0
        ? `<animate attributeName="fill" values="${color};${P.levels[0]};${color}" keyTimes="0;${tEat.toFixed(4)};${tRegrow.toFixed(4)}" calcMode="discrete" dur="${loop.toFixed(2)}s" begin="${SNAKE_BEGIN}s" repeatCount="indefinite"/>`
        : "";
      return `<rect class="hm-c" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3.5" fill="${color}"${glow}><title>${dayLabel(d)}</title>${eat}</rect>`;
    })
    .join("\n    ");

  const peakPos = pos(peakIdx);
  const peakHalo = (peak.count || 0) > 0
    ? `<rect class="hm-motion" x="${peakPos.x - 2.5}" y="${peakPos.y - 2.5}" width="${CELL + 5}" height="${CELL + 5}" rx="5" fill="none" stroke="${P.accentSoft}" stroke-width="1.6" opacity=".9"><animate attributeName="opacity" values=".95;.28;.95" dur="2.2s" repeatCount="indefinite"/><title>Busiest day: ${peak.count} contributions · ${fmt(toDate(peak.date))}</title></rect>`
    : "";

  const SEGMENTS = 9;
  const snakeSvg = Array.from({ length: SEGMENTS }, (_, k) => {
    const seg = SEGMENTS - 1 - k;
    const size = Math.max(9.2, CELL - seg * 0.72);
    const fill = seg === 0 ? P.snake[0] : seg < 3 ? P.snake[1] : seg < 6 ? P.snake[2] : P.snake[3];
    const op = (1 - seg * 0.06).toFixed(2);
    const glow = seg === 0 ? ` filter="url(#${uid}-glow)"` : "";
    const begin = (SNAKE_BEGIN + seg * 0.045).toFixed(3);
    const eyes = seg === 0
      ? `<circle cx="${(size / 2 - 4).toFixed(1)}" cy="-2.6" r="1.35" fill="${P.eye}"/><circle cx="${(size / 2 - 4).toFixed(1)}" cy="2.6" r="1.35" fill="${P.eye}"/>`
      : "";
    return `<g opacity="0"${glow}>
      <animateMotion rotate="auto" dur="${loop.toFixed(2)}s" begin="${begin}s" repeatCount="indefinite" calcMode="linear" keyPoints="${keyPointsStr}" keyTimes="${keyTimesStr}"><mpath href="#${uid}-route"/></animateMotion>
      <animate attributeName="opacity" values="${op};0" keyTimes="0;${runFrac}" calcMode="discrete" dur="${loop.toFixed(2)}s" begin="${begin}s" repeatCount="indefinite"/>
      <rect x="${(-size / 2).toFixed(1)}" y="${(-size / 2).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size / 2.6).toFixed(1)}" fill="${fill}"/>${eyes}
    </g>`;
  }).join("\n    ");

  let streakSvg = "";
  if (best > 1) {
    const startPos = pos(bestStart);
    const labelX = Math.min(startPos.x, W - 490);
    streakSvg = `<g class="hm-fade" style="animation-delay:2.2s">
      <path d="M${startPos.x + CELL / 2} ${GRID_Y + 7 * STEP - 2} V ${GRID_Y + 7 * STEP + 10}" stroke="${P.accentSoft}" stroke-opacity=".7"/>
      <text class="hm-mono" x="${labelX}" y="${GRID_Y + 7 * STEP + 29}" font-size="13.5" font-weight="600" letter-spacing="1.2" fill="${P.accentSoft}">LONGEST STREAK · ${best}D · ${fmt(toDate(days[bestStart].date)).toUpperCase()} – ${fmt(toDate(days[bestEnd].date)).toUpperCase()}</text>
    </g>`;
  }

  const stats = [
    ["ACTIVE DAYS", String(active), `of ${days.length} days`],
    ["LONGEST STREAK", `${best}d`, "consecutive"],
    ["BUSIEST DAY", String(peak.count || 0), fmt(toDate(peak.date))],
  ];
  const statXs = [626, 796, 972];
  const statsSvg = stats
    .map(([label, value, sub], i) => {
      return `<g transform="translate(${statXs[i]} 58)">
      <text class="hm-mono" font-size="13" font-weight="600" letter-spacing="1.4" fill="${P.accent}">${label}</text>
      <text class="hm-disp" y="50" font-size="44" font-weight="600" fill="${P.ink}">${esc(value)}</text>
      <text class="hm-mono" y="76" font-size="12.5" fill="${P.muted}">${esc(sub)}</text>
    </g>`;
    })
    .join("\n    ");

  const legendX = GRID_X + actualGridW - (5 * 20 + 96);
  const legend = P.levels.map((c, i) => `<rect x="${legendX + 46 + i * 20}" y="402" width="14" height="14" rx="3.5" fill="${c}"/>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="${uid}-title ${uid}-desc">
  <title id="${uid}-title">GitHub contributions for @${esc(data.login)}</title>
  <desc id="${uid}-desc">${total} contributions from ${fmt(first)} to ${fmt(last)}: ${active} active days, longest streak ${best} days, busiest day ${peak.count || 0} contributions on ${fmt(toDate(peak.date))}.</desc>
  <defs>
    <path id="${uid}-route" d="${routeD}"/>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.bg0}"/><stop offset="1" stop-color="${P.bg1}"/></linearGradient>
    <radialGradient id="${uid}-light" cx="84%" cy="10%" r="76%"><stop offset="0" stop-color="${P.glow}" stop-opacity="${P.glowOp}"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>
    <filter id="${uid}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    .hm-disp { font-family: ${DISPLAY}; }
    .hm-mono { font-family: ${MONO}; }
    .hm-c { transform-box: fill-box; transform-origin: center; animation: hm-in .75s cubic-bezier(.34,1.56,.64,1) both; }
    .hm-fade { animation: hm-fade 1.1s ease both; }
    @keyframes hm-in { from { opacity: 0; transform: scale(.2); } to { opacity: 1; transform: none; } }
    @keyframes hm-fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .hm-c, .hm-fade { animation: none; } .hm-motion { display: none; } }
  </style>

  <rect width="${W}" height="${H}" rx="22" fill="url(#${uid}-bg)"/>
  <rect width="${W}" height="${H}" rx="22" fill="url(#${uid}-light)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${P.border}" stroke-opacity="${P.borderOp}"/>

  <g class="hm-fade">
    <text class="hm-mono" x="${GRID_X}" y="58" font-size="13.5" font-weight="600" letter-spacing="2.2" fill="${P.subAccent}">COMMIT ACTIVITY</text>
    <text class="hm-disp" x="${GRID_X - 2}" y="108" font-size="44" font-weight="600" fill="${P.ink}">${total.toLocaleString("en-US")} <tspan font-style="italic" font-weight="500" fill="${P.accentSoft}">contributions</tspan></text>
    <text class="hm-mono" x="${GRID_X}" y="134" font-size="13" fill="${P.muted}">${MONTHS[first.getUTCMonth()]} '${String(first.getUTCFullYear()).slice(2)} – ${MONTHS[last.getUTCMonth()]} '${String(last.getUTCFullYear()).slice(2)} · @${esc(data.login)}</text>
    <line x1="588" y1="44" x2="588" y2="142" stroke="${P.border}" stroke-opacity=".28"/>
    ${statsSvg}
  </g>

  <g class="hm-mono" font-size="13.5" font-weight="600" fill="${P.muted}">${monthSvg}</g>
  <g class="hm-mono" font-size="13" font-weight="600" fill="${P.muted}" text-anchor="end">
    <text x="${GRID_X - 12}" y="${GRID_Y + STEP + 12}">Mon</text>
    <text x="${GRID_X - 12}" y="${GRID_Y + 3 * STEP + 12}">Wed</text>
    <text x="${GRID_X - 12}" y="${GRID_Y + 5 * STEP + 12}">Fri</text>
  </g>

  <g>
    ${cellsSvg}
    ${peakHalo}
  </g>

  <g class="hm-motion">
    ${snakeSvg}
  </g>

  ${streakSvg}

  <g class="hm-fade">
    <text class="hm-mono" x="${GRID_X}" y="414" font-size="13" fill="${P.muted}">Updated ${fetched} · refreshed daily</text>
    <text class="hm-mono" x="${legendX}" y="414" font-size="13" fill="${P.muted}">Less</text>
    ${legend}
    <text class="hm-mono" x="${legendX + 46 + 5 * 20 + 6}" y="414" font-size="13" fill="${P.muted}">More</text>
  </g>
</svg>
`;
}

fs.mkdirSync(path.dirname(path.resolve(OUT_DARK)), { recursive: true });
fs.writeFileSync(path.resolve(OUT_DARK), renderTheme("dark"), "utf8");
console.log(`Wrote purple-backdrop green-dots ${OUT_DARK}: ${days.length} days, ${total} contributions, loop ${loop.toFixed(1)}s.`);
