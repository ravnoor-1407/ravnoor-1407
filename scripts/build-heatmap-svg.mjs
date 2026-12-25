#!/usr/bin/env node
/**
 * Renders clean, GitHub-native dual-theme contribution heatmaps from
 * site/data/contributions.json (written by scripts/fetch-contributions.mjs):
 *   - assets/contribution-snake.svg (dark theme, default)
 *   - assets/contribution-heatmap-light.svg (light theme companion)
 *
 * Env: INPUT_PATH (default site/data/contributions.json),
 *      OUTPUT_PATH (default assets/contribution-snake.svg)
 */

import fs from "node:fs";
import path from "node:path";

const INPUT = process.env.INPUT_PATH || "site/data/contributions.json";
const OUTPUT = process.env.OUTPUT_PATH || "assets/contribution-snake.svg";
const OUTPUT_LIGHT = process.env.OUTPUT_LIGHT_PATH || "assets/contribution-heatmap-light.svg";

const W = 1200;
const H = 316;
const CELL = 15;
const GAP = 4;
const STEP = CELL + GAP;
const GRID_X = 96;
const GRID_Y = 128;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`;
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const fmt = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PALETTES = {
  dark: {
    card: "#161b22",
    border: "#30363d",
    ink: "#f0f6fc",
    muted: "#8b949e",
    accent: "#58a6ff",
    accentLine: "#3fb950",
    levels: ["#21262d", "#0e4429", "#006d32", "#26a641", "#39d353"],
    snake: ["#56d364", "#3fb950", "#2ea043", "#238636", "#196c2e", "#0e4429"],
    eyeFill: "#f0f6fc",
    pupil: "#0d1117",
  },
  light: {
    card: "#f6f8fa",
    border: "#d0d7de",
    ink: "#1f2328",
    muted: "#656d76",
    accent: "#0969da",
    accentLine: "#1a7f37",
    levels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
    snake: ["#2da44e", "#1a7f37", "#116329", "#0f5323", "#0a411a", "#083314"],
    eyeFill: "#ffffff",
    pupil: "#1f2328",
  },
};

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

const total = days.reduce((s, d) => s + (d.count || 0), 0);
const active = days.filter((d) => (d.count || 0) > 0).length;
const peak = days.reduce((a, b) => ((b.count || 0) > (a.count || 0) ? b : a), days[0]);
const first = toDate(days[0].date);
const last = toDate(days[days.length - 1].date);
const fetched = data.fetchedAt ? fmt(new Date(data.fetchedAt)) : fmt(last);

let best = 0, bestStart = 0, bestEnd = 0, cur = 0, curStart = 0;
days.forEach((d, i) => {
  if ((d.count || 0) > 0) {
    if (cur === 0) curStart = i;
    cur += 1;
    if (cur > best) {
      best = cur;
      bestStart = curStart;
      bestEnd = i;
    }
  } else {
    cur = 0;
  }
});

const offset = first.getUTCDay();
const pos = (i) => {
  const n = i + offset;
  return { x: GRID_X + Math.floor(n / 7) * STEP, y: GRID_Y + (n % 7) * STEP };
};
const totalCols = Math.floor((days.length - 1 + offset) / 7) + 1;
const gridRight = GRID_X + (totalCols - 1) * STEP + CELL;

// Center grid horizontally inside 1200px canvas for balanced margins
const actualGridW = totalCols * STEP - GAP;
const xShift = Math.round((W - actualGridW) / 2) - GRID_X;

const posC = (i) => {
  const p = pos(i);
  return { x: p.x + xShift, y: p.y };
};
const leftEdge = GRID_X + xShift;
const rightEdge = gridRight + xShift;

// Month labels (skip colliding first partial month)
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
  .map(({ col, text }) => `<text x="${leftEdge + col * STEP}" y="${GRID_Y - 12}">${text}</text>`)
  .join("");

// Snake path sweeping columns smoothly
const stops = [];
days.forEach((d, i) => {
  if ((d.count || 0) > 0) stops.push(i);
});
// Build clean gentle zig-zag across entire calendar
const snakePts = [];
for (let c = 0; c < totalCols; c++) {
  const rows = c % 2 === 0 ? [0, 6] : [6, 0];
  for (const r of rows) {
    snakePts.push({ x: leftEdge + c * STEP + CELL / 2, y: GRID_Y + r * STEP + CELL / 2 });
  }
}
const routeD = snakePts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
const LOOP_DUR = 24;
const SEGMENTS = 10;
const SEG_DELAY = 0.09;

function renderTheme(mode) {
  const pal = PALETTES[mode];
  const cellsSvg = days
    .map((d, i) => {
      const { x, y } = posC(i);
      const lvl = Math.min(4, Math.max(0, d.level || 0));
      const fill = pal.levels[lvl];
      return `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3.5" fill="${fill}"><title>${d.count || 0} contributions · ${fmt(toDate(d.date))}</title></rect>`;
    })
    .join("\n    ");

  const stats = [
    ["CONTRIBUTIONS", total.toLocaleString("en-US")],
    ["ACTIVE DAYS", `${active}`],
    ["LONGEST STREAK", `${best}d`],
    ["BUSIEST DAY", `${peak.count}`],
  ];
  const statsSvg = stats
    .map(([label, value], i) => {
      const colRight = rightEdge - (3 - i) * 124;
      return `<g transform="translate(${colRight} 34)">
        <text class="m" text-anchor="end" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="${pal.muted}">${label}</text>
        <text class="s" text-anchor="end" y="34" font-size="28" font-weight="700" fill="${pal.ink}">${esc(value)}</text>
      </g>`;
    })
    .join("\n    ");

  const snakeSvg = Array.from({ length: SEGMENTS }, (_, k) => {
    const seg = SEGMENTS - 1 - k;
    const size = Math.max(7.5, CELL - 1.5 - seg * 0.65);
    const fill = pal.snake[Math.min(pal.snake.length - 1, Math.floor((seg / SEGMENTS) * pal.snake.length))];
    const op = (0.95 - seg * 0.05).toFixed(2);
    const begin = (seg * SEG_DELAY).toFixed(2);
    const eyes = seg === 0
      ? `<circle cx="${(size * 0.16).toFixed(1)}" cy="-2.8" r="1.4" fill="${pal.eyeFill}"/><circle cx="${(size * 0.24).toFixed(1)}" cy="-2.8" r="0.8" fill="${pal.pupil}"/><circle cx="${(size * 0.16).toFixed(1)}" cy="2.8" r="1.4" fill="${pal.eyeFill}"/><circle cx="${(size * 0.24).toFixed(1)}" cy="2.8" r="0.8" fill="${pal.pupil}"/>`
      : "";
    return `<g opacity="0">
      <animateMotion path="${routeD}" rotate="auto" dur="${LOOP_DUR}s" begin="${begin}s" repeatCount="indefinite" calcMode="linear"/>
      <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;0.03;0.97;1" dur="${LOOP_DUR}s" begin="${begin}s" repeatCount="indefinite"/>
      <rect x="${(-size / 2).toFixed(1)}" y="${(-size / 2).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size * 0.4).toFixed(1)}" fill="${fill}"/>${eyes}
    </g>`;
  }).join("\n    ");

  const legendStart = rightEdge - 5 * 16 - 58;
  const legend = pal.levels
    .map((c, i) => `<rect x="${legendStart + 30 + i * 16}" y="275" width="11" height="11" rx="2.5" fill="${c}"/>`)
    .join("");

  const streakText = best > 1
    ? `Longest streak: ${best} days (${fmt(toDate(days[bestStart].date))} – ${fmt(toDate(days[bestEnd].date))})`
    : `Snapshot: ${fetched}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="hm-t-${mode} hm-d-${mode}">
  <title id="hm-t-${mode}">GitHub contributions for @${esc(data.login)}</title>
  <desc id="hm-d-${mode}">${total} contributions from ${fmt(first)} to ${fmt(last)}: ${active} active days, longest streak ${best} days, busiest day ${peak.count} contributions on ${fmt(toDate(peak.date))}.</desc>
  <style>
    .s { font-family: ${SANS}; }
    .m { font-family: ${MONO}; }
    @media (prefers-reduced-motion: reduce) { .hm-motion { display: none; } }
  </style>

  <rect width="${W}" height="${H}" rx="14" fill="${pal.card}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${pal.border}" stroke-width="1"/>

  <!-- Header -->
  <text class="m" x="${leftEdge}" y="44" font-size="11" font-weight="600" letter-spacing="1.6" fill="${pal.accentLine}">GITHUB ACTIVITY</text>
  <text class="s" x="${leftEdge}" y="72" font-size="22" font-weight="700" letter-spacing="-0.4" fill="${pal.ink}">${total.toLocaleString("en-US")} contributions <tspan font-weight="400" fill="${pal.muted}">in the last year</tspan></text>
  ${statsSvg}

  <!-- Month & weekday labels -->
  <g class="m" font-size="10.5" fill="${pal.muted}">${monthSvg}</g>
  <g class="m" font-size="10" fill="${pal.muted}" text-anchor="end">
    <text x="${leftEdge - 10}" y="${GRID_Y + STEP + 11}">Mon</text>
    <text x="${leftEdge - 10}" y="${GRID_Y + 3 * STEP + 11}">Wed</text>
    <text x="${leftEdge - 10}" y="${GRID_Y + 5 * STEP + 11}">Fri</text>
  </g>

  <!-- Heatmap cells -->
  <g>
    ${cellsSvg}
  </g>

  <!-- Subtle animated snake -->
  <g class="hm-motion">
    ${snakeSvg}
  </g>

  <!-- Footer -->
  <text class="m" x="${leftEdge}" y="284" font-size="10.5" fill="${pal.muted}">${esc(streakText)} · Updated ${fetched}</text>
  <text class="m" x="${legendStart}" y="284" font-size="10" fill="${pal.muted}">Less</text>
  ${legend}
  <text class="m" x="${legendStart + 30 + 5 * 16 + 4}" y="284" font-size="10" fill="${pal.muted}">More</text>
</svg>
`;
}

const outDark = path.resolve(OUTPUT);
fs.mkdirSync(path.dirname(outDark), { recursive: true });
fs.writeFileSync(outDark, renderTheme("dark"), "utf8");
console.log(`Wrote ${OUTPUT} (dark): ${days.length} days, ${total} contributions.`);

if (OUTPUT === "assets/contribution-snake.svg") {
  const outLight = path.resolve(OUTPUT_LIGHT);
  fs.writeFileSync(outLight, renderTheme("light"), "utf8");
  console.log(`Wrote ${OUTPUT_LIGHT} (light): ${days.length} days, ${total} contributions.`);
}
