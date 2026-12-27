#!/usr/bin/env node
/**
 * Auto-syncs new public GitHub repositories (from site/data/stats.json)
 * and new PDF certificates (from public Google Drive folder via API v3)
 * into site/data/profile.json — and keeps README.md project markers in sync.
 *
 * Existing curated entries are preserved untouched (no overwrites, no dupes).
 *
 * Env:
 *   GDRIVE_API_KEY   - Optional read-only Google Cloud API key (Drive API v3).
 *                      If unset, Google Drive sync is skipped gracefully.
 *   GDRIVE_FOLDER_ID - Optional Drive folder ID (defaults to certificates folder).
 */

import fs from "node:fs";
import path from "node:path";

const PROFILE_PATH = path.resolve("site/data/profile.json");
const STATS_PATH = path.resolve("site/data/stats.json");
const README_PATH = path.resolve("README.md");

const DEFAULT_DRIVE_FOLDER_ID = "1qG2SCD3AvDuX7XmUgUDwslBRvFc4QdJK";
const DRIVE_FOLDER_ID = process.env.GDRIVE_FOLDER_ID || DEFAULT_DRIVE_FOLDER_ID;
const DRIVE_API_KEY = process.env.GDRIVE_API_KEY || "";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const warn = (msg) => {
  if (process.env.GITHUB_ACTIONS) console.log(`::warning::${msg}`);
  else console.warn(msg);
};

const normUrl = (u) => String(u || "").trim().replace(/\/+$/, "").toLowerCase();
const extractDriveId = (u) => {
  const m = String(u || "").match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
};

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const humanizeRepo = (name) =>
  String(name || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .trim();

const splitLines = (text, maxLen = 76) => {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  let l1 = "";
  let l2 = "";
  for (const w of words) {
    if (!l2 && (l1 ? `${l1} ${w}` : w).length <= maxLen) {
      l1 = l1 ? `${l1} ${w}` : w;
    } else if ((l2 ? `${l2} ${w}` : w).length <= maxLen) {
      l2 = l2 ? `${l2} ${w}` : w;
    } else {
      l2 = `${l2.slice(0, maxLen - 1).trimEnd()}…`;
      break;
    }
  }
  return [
    l1 || "Explore the source repository for architecture and live details.",
    l2 || "Built with clean code and pushed directly to GitHub.",
  ];
};

const fmtMonthYear = (iso) => {
  if (!iso) return String(new Date().getUTCFullYear());
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(new Date().getUTCFullYear());
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const parseDrivePdfName = (rawName, createdTime) => {
  const base = String(rawName || "")
    .replace(/\.pdf$/i, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Pattern: "Issuer - Certificate Title - Mon YYYY" or "Issuer - Title"
  const parts = base.split(/\s+[-–—]\s+/).map((p) => p.trim()).filter(Boolean);
  let title = base;
  let issuer = "Verified Credential";
  let date = fmtMonthYear(createdTime);

  const dateRe = /^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}$|^\d{4}$/i;
  if (parts.length >= 3 && dateRe.test(parts[parts.length - 1])) {
    issuer = parts[0];
    date = parts[parts.length - 1];
    title = parts.slice(1, -1).join(" — ");
  } else if (parts.length >= 2) {
    issuer = parts[0];
    title = parts.slice(1).join(" — ");
  }

  const upper = `${issuer} ${title}`.toUpperCase();
  let category = `${issuer.split(/\s+/)[0].toUpperCase()} · CERT`;
  if (upper.includes("IBM")) category = "AI · IBM";
  else if (upper.includes("CISCO")) category = "CISCO · CERT";
  else if (upper.includes("INTERN")) category = "INTERNSHIP";
  else if (upper.includes("HACKATHON") || upper.includes("CODE-A-HAUNT")) category = "HACKATHON";
  else if (upper.includes("TRAINING")) category = "TRAINING";
  else if (upper.includes("COURSERA")) category = "COURSERA";
  else if (upper.includes("INFOSYS")) category = "SPRINGBOARD";

  return { title, issuer, date, category };
};

function syncGitHubRepos(profile, stats) {
  const allRepos = Array.isArray(stats?.github?.allRepos) ? stats.github.allRepos : [];
  if (!allRepos.length) {
    console.log("Repo sync: no allRepos array in stats.json yet; skipping.");
    return { addedRepos: [], updatedDemoCount: 0 };
  }

  const ignored = new Set(
    [profile.github || "ravnoor-1407", ...(profile.ignoreRepos || [])].map((n) =>
      String(n).toLowerCase()
    )
  );
  const existingByUrl = new Map(
    (profile.projects || []).map((p) => [normUrl(p.repoUrl), p])
  );

  const addedRepos = [];
  let updatedDemoCount = 0;

  for (const repo of allRepos) {
    if (!repo?.name || !repo?.url) continue;
    if (ignored.has(repo.name.toLowerCase())) continue;

    const existing = existingByUrl.get(normUrl(repo.url));
    if (existing) {
      // Backfill demoUrl if curated entry didn't have one and GitHub now has a Homepage URL
      if (!existing.demoUrl && repo.homepage && /^https?:\/\//i.test(repo.homepage)) {
        existing.demoUrl = repo.homepage;
        try {
          existing.demoLabel = new URL(repo.homepage).hostname.replace(/^www\./, "");
        } catch {
          existing.demoLabel = "Live Demo";
        }
        updatedDemoCount += 1;
      }
      continue;
    }

    const num = String((profile.projects?.length || 0) + 1).padStart(2, "0");
    const slug = slugify(repo.name);
    const id = `p-auto-${slug}`;
    const lang = repo.primaryLanguage || "Code";
    const year = (repo.createdAt || "").slice(0, 4) || String(new Date().getUTCFullYear());
    const hasDemo = repo.homepage && /^https?:\/\//i.test(repo.homepage);
    let demoLabel = "";
    if (hasDemo) {
      try {
        demoLabel = new URL(repo.homepage).hostname.replace(/^www\./, "");
      } catch {
        demoLabel = "Live Demo";
      }
    }

    const desc =
      repo.description ||
      `Public ${lang} repository on GitHub showcasing practical software engineering.`;
    const [detail1, detail2] = splitLines(desc, 76);
    const topicChips = (repo.topics || []).slice(0, 5).map((t) =>
      String(t)
        .replace(/[-_]+/g, " ")
        .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    );
    const chips = [lang, ...topicChips.filter((t) => t.toLowerCase() !== lang.toLowerCase())].slice(0, 6);

    const newProj = {
      slug,
      id,
      kicker: `${num} · ${lang.toUpperCase()} · ${hasDemo ? "LIVE" : "PROJECT"} · ${year}`,
      title: humanizeRepo(repo.name),
      tagline: desc.length > 74 ? `${desc.slice(0, 73).trimEnd()}…` : desc,
      detail1,
      detail2,
      built: chips.join(" · "),
      repoUrl: repo.url,
      ...(hasDemo ? { demoUrl: repo.homepage, demoLabel } : {}),
      metrics: [
        [lang, "primary language"],
        [String(repo.stars || 0), repo.stars === 1 ? "GitHub star" : "GitHub stars"],
        [hasDemo ? "Live" : year, hasDemo ? "deployed URL" : "published"],
      ],
      chips,
      autoSynced: true,
    };

    profile.projects.push(newProj);
    existingByUrl.set(normUrl(repo.url), newProj);
    addedRepos.push(newProj);
  }

  return { addedRepos, updatedDemoCount };
}

async function fetchAllDrivePdfs() {
  const files = [];
  let pageToken = "";
  for (let page = 0; page < 10; page++) {
    const q = encodeURIComponent(
      `'${DRIVE_FOLDER_ID}' in parents and mimeType='application/pdf' and trashed=false`
    );
    const params = new URLSearchParams({
      q,
      fields: "nextPageToken,files(id,name,createdTime,modifiedTime)",
      pageSize: "200",
      orderBy: "createdTime desc",
      key: DRIVE_API_KEY,
    });
    if (pageToken) params.set("pageToken", pageToken);

    const url = `https://www.googleapis.com/drive/v3/files?${params.toString()}`;
    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Drive API ${res.status}: ${body.slice(0, 160)}`);
    }
    const json = await res.json();
    if (Array.isArray(json.files)) files.push(...json.files);
    if (!json.nextPageToken) break;
    pageToken = json.nextPageToken;
  }
  return files;
}

async function syncDriveCertificates(profile) {
  if (!DRIVE_API_KEY) {
    console.log(
      "Drive sync: GDRIVE_API_KEY not configured yet; skipping (add it in GitHub Secrets for auto PDF sync)."
    );
    return [];
  }

  const pdfs = await fetchAllDrivePdfs();
  const knownIds = new Set(
    (profile.certifications || []).map((c) => extractDriveId(c.pdfUrl)).filter(Boolean)
  );
  const added = [];

  for (const file of pdfs) {
    if (!file?.id || knownIds.has(file.id)) continue;
    const parsed = parseDrivePdfName(file.name, file.createdTime || file.modifiedTime);
    const nextNum = String((profile.certifications?.length || 0) + 1).padStart(2, "0");
    const cert = {
      id: nextNum,
      category: parsed.category,
      name: parsed.title,
      issuer: parsed.issuer,
      date: parsed.date,
      pdfUrl: `https://drive.google.com/file/d/${file.id}/view`,
      autoSynced: true,
    };
    profile.certifications.push(cert);
    knownIds.add(file.id);
    added.push(cert);
  }

  return added;
}

function syncReadmeMarkers(addedRepos) {
  if (!addedRepos.length || !fs.existsSync(README_PATH)) return false;
  let readme = fs.readFileSync(README_PATH, "utf8");
  const endMarker = "<!-- AUTO-PROJECTS:END -->";
  if (!readme.includes(endMarker)) {
    warn("README.md missing <!-- AUTO-PROJECTS:END --> marker; could not append new project cards.");
    return false;
  }

  const snippets = addedRepos
    .filter((p) => !readme.includes(`assets/project-${p.slug}.svg`))
    .map((p) => {
      const demoBadge = p.demoUrl
        ? `<a href="${p.demoUrl}"><img src="https://img.shields.io/badge/Live_Demo-${encodeURIComponent(p.demoLabel || "Visit").replace(/-/g, "--")}-0891B2?style=flat-square&labelColor=0B1020&logoColor=22D3EE&logo=vercel" alt="${p.title} live demo"></a> &nbsp; `
        : "";
      const repoBadge = `<a href="${p.repoUrl}"><img src="https://img.shields.io/badge/Source-${encodeURIComponent(p.title.replace(/\s+/g, "_")).replace(/-/g, "--")}-4C1D95?style=flat-square&labelColor=0B1020&logoColor=22D3EE&logo=github" alt="${p.title} repository"></a>`;
      return `\n<!-- Auto-synced: ${p.title} -->\n<a href="https://ravnoor-1407.github.io/ravnoor-1407/#${p.id}-title">\n  <img src="assets/project-${p.slug}.svg" width="100%" alt="${p.title}: ${p.tagline}">\n</a>\n<p align="center">\n  <sub>${demoBadge}${repoBadge}</sub>\n</p>\n`;
    })
    .join("");

  if (!snippets) return false;
  readme = readme.replace(endMarker, `${snippets}${endMarker}`);
  fs.writeFileSync(README_PATH, readme, "utf8");
  return true;
}

async function main() {
  const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, "utf8"));
  const stats = fs.existsSync(STATS_PATH)
    ? JSON.parse(fs.readFileSync(STATS_PATH, "utf8"))
    : null;

  const { addedRepos, updatedDemoCount } = syncGitHubRepos(profile, stats);

  let addedCerts = [];
  try {
    addedCerts = await syncDriveCertificates(profile);
  } catch (err) {
    warn(`Google Drive sync failed (${err.message}); keeping existing certificates.`);
  }

  const changed = addedRepos.length > 0 || updatedDemoCount > 0 || addedCerts.length > 0;
  if (changed) {
    profile.lastSyncedAt = new Date().toISOString();
    fs.writeFileSync(PROFILE_PATH, JSON.stringify(profile, null, 2) + "\n", "utf8");
    syncReadmeMarkers(addedRepos);
  }

  console.log(
    `Profile sync complete: +${addedRepos.length} repo(s), ${updatedDemoCount} demo link(s) updated, +${addedCerts.length} Drive PDF(s).`
  );
}

main();
