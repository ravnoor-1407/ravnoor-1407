#!/usr/bin/env node
/**
 * Renders assets/contribution-snake.svg for the profile README from the real
 * contribution snapshot in site/data/contributions.json (written by
 * scripts/fetch-contributions.mjs). No data is invented: if the snapshot is
 * missing or too short, the script exits without touching the existing SVG.
 *
 * Uses the Sushmitadasari-main serpentine contribution-eating snake design in
 * the portfolio's "Cyber Midnight & Electric Purple" palette, while reusing a
 * single <path> via <mpath> to avoid duplicating the route string 9x.
 *
 * Env: INPUT_PATH (default site/data/contributions.json),
 *      OUTPUT_PATH (default assets/contribution-snake.svg)
 */

import fs from "node:fs";
import path from "node:path";

const INPUT = process.env.INPUT_PATH || "site/data/contributions.json";
const OUTPUT = process.env.OUTPUT_PATH || "assets/contribution-snake.svg";

const W = 1200;
const H = 408;
const CELL = 15;
const GAP = 4;
const STEP = CELL + GAP;
const GRID_Y = 180;
const LEVELS = ["#111830", "#1E1B4B", "#4C1D95", "#8B5CF6", "#22D3EE"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SERIF = `Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const fmt = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

if (!fs.existsSync(INPUT)) {
  console.warn(`No snapshot at ${INPUT}; leaving ${OUTPUT} unchanged.`);
  process.exit(0);
}

const data = JSON.parse(fs.readFileSync(INPUT, "utf8"));
const days = (data.days || []).filter((d) => d && d.date);
if (days.length < 300) {
  console.warn(`Snapshot has only ${days.length} days; leaving ${OUTPUT} unchanged.`);
  process.exit(0);
}

/* ---- Stats (computed from real data only) ---- */
let total = 0, active = 0, run = 0, best = 0, bestEnd = -1, peak = days[0];
days.forEach((d, i) => {
  const count = d.count || 0;
  total += count;
  if (count > 0) {
    active += 1;
    if (++run > best) {
      best = run;
      bestEnd = i;
    }
    if (count > (peak.count || 0)) peak = d;
  } else {
    run = 0;
  }
});
const bestStart = bestEnd - best + 1;
const first = toDate(days[0].date);
const last = toDate(days[days.length - 1].date);
const fetched = data.fetchedAt ? fmt(new Date(data.fetchedAt)) : fmt(last);

/* ---- Centered calendar grid ---- */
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

/* ---- Connected serpentine snake that eats each active cell ---- */
const center = (week, dow) => [GRID_X + week * STEP + CELL / 2, GRID_Y + dow * STEP + CELL / 2];
const route = [];
for (let w = 0; w < weeksCount; w++) {
  for (let r = 0; r < 7; r++) {
    route.push(center(w, w % 2 === 0 ? r : 6 - r));
  }
}
const [fx, fy] = route[0];
const [lx, ly] = route[route.length - 1];
route.unshift([fx, fy - STEP]);
route.push([lx + STEP, ly]);

const SNAKE_DT = 0.055; // seconds per cell (exact cell spacing keeps segments connected!)
const SNAKE_BEGIN = 2.2;
const runTime = (route.length - 1) * SNAKE_DT;
const loop = runTime + 3.4;
const runFrac = (runTime / loop).toFixed(4);
const routeD = "M" + route.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

const routeIndex = (i) => {
  const { week, dow } = pos(i);
  return week * 7 + (week % 2 === 0 ? dow : 6 - dow) + 1;
};

const cellsSvg = days
  .map((d, i) => {
    const { week, dow, x, y } = pos(i);
    const delay = (0.28 + (week + dow * 1.5) * 0.016).toFixed(3);
    const lvl = Math.min(4, Math.max(0, d.level || 0));
    const glow = lvl === 4 ? ' filter="url(#hm-glow)"' : "";
    const color = LEVELS[lvl];
    const eat = (d.count || 0) > 0
      ? `<animate attributeName="fill" values="${color};${LEVELS[0]}" keyTimes="0;${((routeIndex(i) * SNAKE_DT) / loop).toFixed(4)}" calcMode="discrete" dur="${loop.toFixed(2)}s" begin="${SNAKE_BEGIN}s" repeatCount="indefinite"/>`
      : "";
    return `<rect class="hm-c" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3.5" fill="${color}"${glow}><title>${dayLabel(d)}</title>${eat}</rect>`;
  })
  .join("\n    ");

// Connected overlapping snake segments referencing the single <path id="hm-route">
const SEGMENTS = 9;
const snakeSvg = Array.from({ length: SEGMENTS }, (_, k) => {
  const seg = SEGMENTS - 1 - k; // tail first so head sits on top
  const size = Math.max(9.2, CELL - seg * 0.72);
  const fill = seg === 0 ? "#F8FAFC" : seg < 3 ? "#67E8F9" : seg < 6 ? "#22D3EE" : "#8B5CF6";
  const op = (1 - seg * 0.06).toFixed(2);
  const glow = seg === 0 ? ' filter="url(#hm-glow)"' : "";
  const begin = (SNAKE_BEGIN + seg * SNAKE_DT).toFixed(3);
  const eyes = seg === 0
    ? `<circle cx="${(size / 2 - 4).toFixed(1)}" cy="-2.6" r="1.35" fill="#050814"/><circle cx="${(size / 2 - 4).toFixed(1)}" cy="2.6" r="1.35" fill="#050814"/>`
    : "";
  return `<g opacity="0"${glow}>
      <animateMotion rotate="auto" dur="${loop.toFixed(2)}s" begin="${begin}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${runFrac};1"><mpath href="#hm-route"/></animateMotion>
      <animate attributeName="opacity" values="${op};0" keyTimes="0;${runFrac}" calcMode="discrete" dur="${loop.toFixed(2)}s" begin="${begin}s" repeatCount="indefinite"/>
      <rect x="${(-size / 2).toFixed(1)}" y="${(-size / 2).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size / 2.6).toFixed(1)}" fill="${fill}"/>${eyes}
    </g>`;
}).join("\n    ");

/* ---- Streak callout ---- */
let streakSvg = "";
if (best > 1) {
  const startPos = pos(bestStart);
  const labelX = Math.min(startPos.x, W - 430);
  streakSvg = `<g class="hm-fade" style="animation-delay:2.4s">
      <path d="M${startPos.x + CELL / 2} ${GRID_Y + 7 * STEP - 2} V ${GRID_Y + 7 * STEP + 10}" stroke="#22D3EE" stroke-opacity=".6"/>
      <text class="hm-mono" x="${labelX}" y="${GRID_Y + 7 * STEP + 26}" font-size="11.5" letter-spacing="1.4" fill="#67E8F9">LONGEST STREAK · ${best} DAYS · ${fmt(toDate(days[bestStart].date)).toUpperCase()} – ${fmt(toDate(days[bestEnd].date)).toUpperCase()}</text>
    </g>`;
}

/* ---- Month labels (skip colliding partial first month) ---- */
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
  .map(({ col, text }) => `<text x="${GRID_X + col * STEP}" y="${GRID_Y - 12}">${text}</text>`)
  .join("");

/* ---- Header stats (single clean occurrence — no duplicate total!) ---- */
const stats = [
  ["CONTRIBUTIONS", total.toLocaleString("en-US"), `${MONTHS[first.getUTCMonth()]} ${first.getUTCFullYear()} – ${MONTHS[last.getUTCMonth()]} ${last.getUTCFullYear()}`],
  ["ACTIVE DAYS", String(active), `of ${days.length} days`],
  ["LONGEST STREAK", `${best}d`, "consecutive days"],
  ["BUSIEST DAY", String(peak.count || 0), fmt(toDate(peak.date))],
];
const statsSvg = stats
  .map(([label, value, sub], i) => {
    const x = 602 + i * 144;
    return `<g transform="translate(${x} 58)">
      <text class="hm-mono" font-size="11" letter-spacing="1.4" fill="#22D3EE">${label}</text>
      <text class="hm-serif" y="42" font-size="36" font-weight="300" fill="#F8FAFC">${esc(value)}</text>
      <text class="hm-mono" y="64" font-size="11" fill="#94A3B8">${esc(sub)}</text>
    </g>`;
  })
  .join("\n    ");

const legendX = GRID_X + actualGridW - (5 * 18 + 80);
const legend = LEVELS.map((c, i) => `<rect x="${legendX + 38 + i * 18}" y="370" width="12" height="12" rx="3" fill="${c}"/>`).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="hm-title hm-desc">
  <title id="hm-title">GitHub contributions for @${esc(data.login)}</title>
  <desc id="hm-desc">${total} contributions from ${fmt(first)} to ${fmt(last)}: ${active} active days, longest streak ${best} days, busiest day ${peak.count || 0} contributions on ${fmt(toDate(peak.date))}. Source: ${esc(data.method || "public GitHub contribution calendar")}, snapshot ${fetched}.</desc>
  <defs>
    <path id="hm-route" d="${routeD}"/>
    <linearGradient id="hm-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0B1020"/><stop offset="1" stop-color="#050814"/>
    </linearGradient>
    <radialGradient id="hm-light" cx="88%" cy="0%" r="70%">
      <stop offset="0" stop-color="#4C1D95" stop-opacity=".62"/><stop offset="1" stop-color="#4C1D95" stop-opacity="0"/>
    </radialGradient>
    <filter id="hm-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <style>
    .hm-serif { font-family: ${SERIF}; }
    .hm-mono { font-family: ${MONO}; }
    .hm-c { transform-box: fill-box; transform-origin: center; animation: hm-in .75s cubic-bezier(.34,1.56,.64,1) both; }
    .hm-fade { animation: hm-fade 1.1s ease both; }
    @keyframes hm-in { from { opacity: 0; transform: scale(.2); } to { opacity: 1; transform: none; } }
    @keyframes hm-fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .hm-c, .hm-fade { animation: none; } .hm-motion { display: none; } }
  </style>

  <rect width="${W}" height="${H}" rx="20" fill="url(#hm-bg)"/>
  <rect width="${W}" height="${H}" rx="20" fill="url(#hm-light)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="#22D3EE" stroke-opacity=".18"/>

  <g class="hm-fade">
    <text class="hm-mono" x="${GRID_X}" y="66" font-size="11.5" letter-spacing="2.4" fill="#8B5CF6">COMMIT LOG · REAL GITHUB ACTIVITY</text>
    <text class="hm-serif" x="${GRID_X - 2}" y="108" font-size="27" font-weight="300" fill="#F8FAFC">A year of building, <tspan font-style="italic" fill="#67E8F9">one square</tspan> at a time.</text>
    ${statsSvg}
  </g>

  <g class="hm-mono" font-size="11.5" fill="#94A3B8">${monthSvg}</g>
  <g class="hm-mono" font-size="11" fill="#94A3B8" text-anchor="end">
    <text x="${GRID_X - 12}" y="${GRID_Y + STEP + 11}">Mon</text>
    <text x="${GRID_X - 12}" y="${GRID_Y + 3 * STEP + 11}">Wed</text>
    <text x="${GRID_X - 12}" y="${GRID_Y + 5 * STEP + 11}">Fri</text>
  </g>

  <g>
    ${cellsSvg}
  </g>

  <g class="hm-motion">
    ${snakeSvg}
  </g>

  ${streakSvg}

  <g class="hm-fade">
    <text class="hm-mono" x="${GRID_X}" y="381" font-size="11" fill="#94A3B8">Source: @${esc(data.login)} public calendar · snapshot ${fetched} · refreshed daily</text>
    <text class="hm-mono" x="${legendX}" y="381" font-size="11" fill="#94A3B8">Less</text>
    ${legend}
    <text class="hm-mono" x="${legendX + 38 + 5 * 18 + 4}" y="381" font-size="11" fill="#94A3B8">More</text>
  </g>
</svg>
`;

const out = path.resolve(OUTPUT);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, svg, "utf8");
console.log(`Wrote ${OUTPUT}: ${days.length} days, ${total} contributions (snapshot ${fetched}).`);
