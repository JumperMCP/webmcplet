/* Optional build step: GitHub stars for a list's items. MIT License; see LICENSE.
 * Used by `build.cjs markdown --github-stars` and `build.cjs try --github-stars`. */
"use strict";

const { responseText } = require("./webmcplet.js");
const REPOSITORY = /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?(?:[?#].*)?$/i;

// "owner/name" for a GitHub repository URL, or null for anything else.
function repositoryOf(url) {
  const match = REPOSITORY.exec(url);
  return match && !match.slice(1).some(part => /^\.{1,2}$/.test(part)) ? match[1] + "/" + match[2] : null;
}

const FIELD = { label: "GitHub stars", type: "number", meaning: "Stargazer count of the GitHub repository.", source: "GitHub REST API" };

async function rateLimited(response) {
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  if (response.headers.has("retry-after") || response.headers.get("x-ratelimit-remaining") === "0") return true;
  const error = JSON.parse(await responseText(response, 256 * 1024));
  return /secondary rate limit/i.test(error?.message);
}

// Record successful observations even when another repository is unavailable.
async function addGithubStars(doc, options = {}) {
  const token = options.token === undefined ? process.env.GITHUB_TOKEN : options.token;
  const fetchImpl = options.fetch || fetch;
  const headers = { accept: "application/vnd.github+json", "user-agent": "WebMCPlet build step", "x-github-api-version": "2022-11-28" };
  if (token) headers.authorization = "Bearer " + token;
  const targets = doc.items.map(item => ({ item, repository: repositoryOf(item.url) })).filter(t => t.repository);
  const counts = { repositories: targets.length, recorded: 0, unavailable: 0, notChecked: 0 };
  const observedAt = new Date().toISOString();
  let next = 0, limited = false;

  async function worker() {
    while (!limited && next < targets.length) {
      const target = targets[next++];
      let stars;
      try {
        const response = await fetchImpl("https://api.github.com/repos/" + target.repository, { headers, redirect: "error", signal: AbortSignal.timeout(15000) });
        if (await rateLimited(response)) {
          limited = true;
          counts.notChecked++;
          continue;
        }
        if (response.ok) stars = JSON.parse(await responseText(response, 256 * 1024))?.stargazers_count;
      } catch {
        // Network, size and decoding errors leave only this observation unavailable.
      }
      if (Number.isInteger(stars) && stars >= 0) {
        target.item.fields = Object.assign({}, target.item.fields, { github_stars: stars });
        counts.recorded++;
      } else {
        counts.unavailable++;
      }
    }
  }
  await Promise.all(Array.from({ length: options.concurrency || 8 }, worker));
  counts.notChecked += targets.length - Math.min(next, targets.length);
  doc.fields = Object.assign({}, doc.fields, { github_stars: Object.assign({}, FIELD, { observed_at: observedAt }) });
  return counts;
}

function describe(counts) {
  return counts.recorded + " of " + counts.repositories + " GitHub repositories have stars; " + counts.unavailable +
    " unavailable" + (counts.notChecked ? ", " + counts.notChecked + " not checked after the rate limit" : "") + ".";
}

module.exports = { repositoryOf, addGithubStars, describe };
