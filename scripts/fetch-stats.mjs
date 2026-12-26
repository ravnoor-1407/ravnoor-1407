#!/usr/bin/env node
/**
 * Fetches live public GitHub stats (repos, stars, followers, top languages,
 * and most recently pushed project repo) into site/data/stats.json.
 * Optionally fetches live LeetCode solved counts when LC_USERNAME is set.
 *
 * If requests fail (offline/rate-limit), keeps any existing snapshot and
 * exits 0 so deploys never break.
 *
 * Env: GH_USERNAME (default from site/data/profile.json),
 *      GH_TOKEN (optional), LC_USERNAME (optional),
 *      OUTPUT_PATH (default site/data/stats.json)
 */

import fs from "node:fs";
import path from "node:path";

const profile = JSON.parse(fs.readFileSync(path.resolve("site/data/profile.json"), "utf8"));
const LOGIN = process.env.GH_USERNAME || profile.github || "ravnoor-1407";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const LC_USER = process.env.LC_USERNAME || "";
const OUTPUT = process.env.OUTPUT_PATH || "site/data/stats.json";

const warn = (msg) => {
  if (process.env.GITHUB_ACTIONS) console.log(`::warning::${msg}`);
  else console.warn(msg);
};

const headers = {
  "User-Agent": "ravnoor-profile-stats",
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function fetchGitHubStats() {
  const user = await fetchJson(`https://api.github.com/users/${LOGIN}`);
  const repos = await fetchJson(`https://api.github.com/users/${LOGIN}/repos?per_page=100&sort=pushed`);
  const own = repos.filter((r) => !r.fork && !r.archived);
  const totalStars = own.reduce((s, r) => s + (r.stargazers_count || 0), 0);

  // Aggregate primary languages across owned repos (fast, 1 API call)
  const langCounts = new Map();
  for (const r of own) {
    if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
  }
  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, repos: count }));

  // Latest active project repo (skip the profile repo itself)
  const latest = own.find((r) => r.name.toLowerCase() !== LOGIN.toLowerCase()) || own[0] || null;

  return {
    login: LOGIN,
    publicRepos: user.public_repos ?? own.length,
    followers: user.followers ?? 0,
    totalStars,
    topLanguages,
    latestRepo: latest
      ? {
          name: latest.name,
          description: latest.description || "",
          language: latest.language || "",
          pushedAt: latest.pushed_at,
          url: latest.html_url,
        }
      : null,
  };
}

async function fetchLeetCode(username) {
  const query = `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}`;
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "ravnoor-profile-stats" },
    body: JSON.stringify({ query, variables: { u: username } }),
  });
  if (!res.ok) throw new Error(`LeetCode ${res.status}`);
  const json = await res.json();
  const rows = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(rows)) throw new Error("LeetCode payload missing submitStatsGlobal");
  const get = (d) => rows.find((r) => r.difficulty === d)?.count ?? 0;
  return { easy: get("Easy"), medium: get("Medium"), hard: get("Hard"), username };
}

async function main() {
  const existingPath = path.resolve(OUTPUT);
  const existing = fs.existsSync(existingPath)
    ? JSON.parse(fs.readFileSync(existingPath, "utf8"))
    : null;

  let githubStats = existing?.github || null;
  let leetcodeStats = existing?.leetcode || null;

  try {
    githubStats = await fetchGitHubStats();
  } catch (err) {
    warn(`Could not refresh GitHub stats (${err.message}); keeping existing snapshot.`);
  }

  if (LC_USER) {
    try {
      leetcodeStats = await fetchLeetCode(LC_USER);
    } catch (err) {
      warn(`Could not refresh LeetCode stats (${err.message}); keeping existing/profile fallback.`);
    }
  }

  if (!githubStats) {
    warn("No GitHub stats snapshot available yet; exiting without writing.");
    return;
  }

  const out = {
    source: `api.github.com/users/${LOGIN}`,
    fetchedAt: new Date().toISOString(),
    github: githubStats,
    ...(leetcodeStats ? { leetcode: leetcodeStats } : {}),
  };

  fs.mkdirSync(path.dirname(existingPath), { recursive: true });
  fs.writeFileSync(existingPath, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(
    `Wrote ${OUTPUT}: ${githubStats.publicRepos} repos, ${githubStats.totalStars} stars, latest=${githubStats.latestRepo?.name || "none"}.`
  );
}

main();
