/* Previews WebMCPlet on a list without touching its site. MIT License; see LICENSE.
 * Adopters need only webmcplet.js, build.cjs and markdown.js (and github.js for stars); this file serves `build.cjs try`. */
"use strict";
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { validate, RELEASE, safeUrl, SOURCE_BYTES, responseText, panelStyles } = require("./webmcplet.js");
const { importMarkdown, readSource } = require("./markdown.js");

const pageStyle = "body{font:16px/1.5 system-ui,sans-serif;max-width:48rem;margin:0 auto;padding:1rem}";
const styleHashes = [pageStyle, panelStyles].map(css =>
  "'sha256-" + require("node:crypto").createHash("sha256").update(css).digest("base64") + "'").join(" ");
const previewPolicy = "default-src 'none'; script-src 'self'; connect-src 'self'; style-src " +
  styleHashes + "; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";

const README_NAMES = ["README.md", "readme.md", "Readme.md", "README.markdown"];

// Raw-file URLs to try for a GitHub repository URL, or null for anything else.
// Raw files, because GitHub's README API truncates large ones.
function readmeUrls(input) {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(input);
  if (!match || match.slice(1).some(part => /^\.{1,2}$/.test(part))) return null;
  return README_NAMES.map(name => "https://raw.githubusercontent.com/" + match[1] + "/" + match[2] + "/HEAD/" + name);
}

async function readReadme(input) {
  const urls = readmeUrls(input);
  if (!urls) {
    if (/^[a-z][a-z0-9+.-]*:\/\/|^[/\\]{2}/i.test(input)) throw Error("Expected a GitHub repository or local README path.");
    return { markdown: readSource(input), source: path.resolve(input) };
  }
  for (const url of urls) {
    const response = await fetch(url, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(15000) });
    if (response.ok) return { markdown: await responseText(response, SOURCE_BYTES), source: url, repository: input.replace(/\/$/, "") };
    if (response.status !== 404) throw new Error(url + " returned " + response.status);
  }
  throw new Error("No README found in " + input);
}

// The README's first top-level heading, without inline Markdown.
function titleOf(markdown, fallback) {
  const heading = /^#\s+(.+?)\s*#*\s*$/m.exec(markdown);
  return heading ? heading[1].replace(/!\[[^\]]*\]\([^)]*\)|<[^>]+>/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").trim() || fallback : fallback;
}

function escape(text) {
  return String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

// A plain page of the list's sections and entries, carrying the same tag an adopter adds.
function page(doc, options = {}) {
  const depth = new Map();
  const body = doc.sections.map(section => {
    const level = Math.min((section.parent ? depth.get(section.parent) : 1) + 1, 6);
    depth.set(section.id, level);
    const entries = doc.items.filter(item => item.sections.includes(section.id)).map(item => {
      const url = safeUrl(item.url), label = escape(item.name);
      const title = url ? '<a href="' + escape(url) + '">' + label + '</a>' : label;
      return "<li>" + title + (item.description ? " - " + escape(item.description) : "") + "</li>";
    });
    return "<h" + level + ">" + escape(section.title) + "</h" + level + ">" + (entries.length ? "\n<ul>\n" + entries.join("\n") + "\n</ul>" : "");
  }).join("\n");
  const assistant = options.assistant ? " data-webmcplet-assistant=\"on\"" : "";
  return "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "<title>" + escape(doc.list.title) + " - WebMCPlet preview</title>\n" +
    "<style>" + pageStyle + "</style>\n" +
    "<script src=\"webmcplet.js\" data-webmcplet-src=\"list.json\" data-webmcplet-title=\"" + escape(doc.list.title) + "\"" + assistant + " defer></script>\n" +
    "</head>\n<body>\n<h1>" + escape(doc.list.title) + "</h1>\n" +
    "<p>" + (options.published ? "WebMCPlet " : "Local preview of WebMCPlet ") + RELEASE + " on " + doc.items.length + " items imported from " +
    (safeUrl(doc.list.source_url) ? "<a href=\"" + escape(doc.list.source_url) + "\">" + escape(doc.list.source_url) + "</a>" : "a local README") +
    ". Open the panel with the corner button.</p>\n" + body + "\n</body>\n</html>\n";
}

// Serves the preview page, the script and the list document from memory on 127.0.0.1.
function serve(files, port) {
  const server = http.createServer((request, response) => {
    response.setHeader("cache-control", "no-store");
    response.setHeader("x-content-type-options", "nosniff");
    response.setHeader("content-security-policy", previewPolicy);
    const port = server.address().port;
    if (!["127.0.0.1:" + port, "localhost:" + port].includes(request.headers.host)) {
      response.writeHead(403); response.end(); return;
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { allow: "GET, HEAD" }); response.end(); return;
    }
    const route = request.url.split("?", 1)[0];
    const key = route === "/" ? "/index.html" : route;
    if (!Object.hasOwn(files, key)) { response.writeHead(404); response.end(); return; }
    const file = files[key];
    response.writeHead(200, { "content-type": file.type });
    response.end(request.method === "HEAD" ? undefined : file.body);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function tryList(input, options = {}) {
  const { markdown, source, repository } = options.tree
    ? { markdown: options.tree.markdown, source: path.resolve(input), repository: options.repository }
    : await readReadme(input);
  const title = options.title || titleOf(markdown, repository ? repository.split("/").pop() : path.basename(input));
  const files = {};
  const server = await serve(files, options.port || 0);
  const url = "http://127.0.0.1:" + server.address().port + "/";
  try {
    const list = { title, page_url: repository || url, generated_at: new Date().toISOString() };
    if (repository) list.source_url = repository;
    if (options.tree) list.source_revision = options.revision;
    const { doc, counts, report } = importMarkdown(markdown, list, options.imports);
    const stars = options.githubStars ? await require("./github.js").addGithubStars(doc, options.github) : null;
    const problems = validate(doc);
    if (problems.length) throw new Error("The imported list is invalid:\n  " + problems.join("\n  "));
    files["/index.html"] = { type: "text/html; charset=utf-8", body: page(doc, options) };
    files["/webmcplet.js"] = { type: "text/javascript; charset=utf-8", body: fs.readFileSync(path.join(__dirname, "webmcplet.js")) };
    files["/list.json"] = { type: "application/json", body: JSON.stringify(doc) };
    return { server, url, source, counts, report, stars, sections: doc.sections.length };
  } catch (error) {
    server.close();
    throw error;
  }
}

module.exports = { readmeUrls, titleOf, page, serve, tryList };
