#!/usr/bin/env node
/**
 * Fetches live public GitHub stats AND detailed progress metrics for the most
 * recently pushed active project repo (currently Nyaya-Sahayak-Legal-AI-Assistant)
 * into site/data/stats.json.
 * Optionally fetches live LeetCode solved counts when LC_USERNAME is set.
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

async function fetchRepoCommitInfo(owner, repoName) {
  const [recentRes, countRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repoName}/commits?per_page=3`, { headers }),
    fetch(`https://api.github.com/repos/${owner}/${repoName}/commits?per_page=1`, { headers }),
  ]);
  if (!recentRes.ok) throw new Error(`${recentRes.status} commits`);
  const commits = await recentRes.json();
  if (!Array.isArray(commits) || commits.length === 0) {
    return { count: 0, countExact: true, latestMessage: "", latestDate: null, recent: [] };
  }

  let count = commits.length;
  const link = countRes.ok ? countRes.headers.get("link") || "" : "";
  const lastMatch = link.match(/page=(\d+)>;\s*rel="last"/);
  if (lastMatch) count = Number(lastMatch[1]);

  const cleanMsg = (m) => String(m || "").split("\n")[0].trim();
  const recent = commits.slice(0, 3).map((c) => ({
    sha: (c.sha || "").slice(0, 7),
    message: cleanMsg(c.commit?.message),
    date: c.commit?.author?.date || c.commit?.committer?.date || null,
  }));

  return {
    count,
    countExact: true,
    latestMessage: recent[0]?.message || "",
    latestDate: recent[0]?.date || null,
    recent,
  };
}

async function fetchLatestProjectDetails(latest) {
  const repoFull = latest.full_name || `${LOGIN}/${latest.name}`;
  const [languagesMap, commitInfo] = await Promise.all([
    fetchJson(`https://api.github.com/repos/${repoFull}/languages`).catch(() => ({})),
    fetchRepoCommitInfo(LOGIN, latest.name).catch(() => ({
      count: 0,
      countExact: true,
      latestMessage: "",
      latestDate: latest.pushed_at,
      recent: [],
    })),
  ]);

  const totalBytes = Object.values(languagesMap).reduce((s, n) => s + Number(n || 0), 0);
  const languages = Object.entries(languagesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: totalBytes > 0 ? Math.round((bytes / totalBytes) * 100) : 0,
    }));

  return {
    name: latest.name,
    fullName: repoFull,
    description: latest.description || "",
    primaryLanguage: latest.language || languages[0]?.name || "",
    homepage: latest.homepage || "",
    url: latest.html_url,
    stars: latest.stargazers_count || 0,
    forks: latest.forks_count || 0,
    openIssues: latest.open_issues_count || 0,
    defaultBranch: latest.default_branch || "main",
    createdAt: latest.created_at || null,
    pushedAt: latest.pushed_at || null,
    sizeKb: latest.size || 0,
    topics: Array.isArray(latest.topics) ? latest.topics : [],
    languages,
    commits: commitInfo,
  };
}

async function fetchGitHubStats() {
  const user = await fetchJson(`https://api.github.com/users/${LOGIN}`);
  const repos = await fetchJson(`https://api.github.com/users/${LOGIN}/repos?per_page=100&sort=pushed`);
  const own = repos.filter((r) => !r.fork && !r.archived);
  const totalStars = own.reduce((s, r) => s + (r.stargazers_count || 0), 0);

  const langCounts = new Map();
  for (const r of own) {
    if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
  }
  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, repos: count }));

  // Pin to featured flagship if present, else most recently pushed non-profile repo
  const featuredRepoName = profile.currentlyBuildingRepo || "Nyaya-Sahayak-Legal-AI-Assistant";
  const latest =
    own.find((r) => r.name.toLowerCase() === featuredRepoName.toLowerCase()) ||
    own.find((r) => r.name.toLowerCase() !== LOGIN.toLowerCase()) ||
    own[0] ||
    null;

  const latestRepo = latest ? await fetchLatestProjectDetails(latest) : null;

  const allRepos = own
    .filter((r) => r.name.toLowerCase() !== LOGIN.toLowerCase())
    .map((r) => ({
      name: r.name,
      fullName: r.full_name || `${LOGIN}/${r.name}`,
      description: r.description || "",
      primaryLanguage: r.language || "",
      homepage: r.homepage || "",
      url: r.html_url,
      stars: r.stargazers_count || 0,
      topics: Array.isArray(r.topics) ? r.topics : [],
      createdAt: r.created_at || null,
      pushedAt: r.pushed_at || null,
    }));

  return {
    login: LOGIN,
    publicRepos: user.public_repos ?? own.length,
    followers: user.followers ?? 0,
    totalStars,
    topLanguages,
    latestRepo,
    allRepos,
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
  const lr = githubStats.latestRepo;
  console.log(
    `Wrote ${OUTPUT}: ${lr?.name || "none"} — ${lr?.commits?.count ?? 0} commits, ${lr?.stars ?? 0} stars, ${lr?.languages?.length ?? 0} langs.`
  );
}

main();
