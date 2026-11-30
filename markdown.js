/* Imports a list README into a WebMCPlet document. MIT License; see LICENSE. */
"use strict";
const { normalizeUrl, safeUrl, SOURCE_BYTES, VERSION } = require("./webmcplet.js");

// Read from a single regular-file descriptor and enforce the allocation limit even if the file grows.
function readSource(filename) {
  const fs = require("node:fs");
  const fd = fs.openSync(filename, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.size > SOURCE_BYTES) throw Error("Expected a regular file of at most 8 MiB.");
    const bytes = Buffer.alloc(stat.size + 1);
    let used = 0;
    while (used < bytes.length) {
      const count = fs.readSync(fd, bytes, used, bytes.length - used, null);
      if (!count) break;
      used += count;
    }
    if (used > stat.size) throw Error("Source changed during import.");
    return bytes.toString("utf8", 0, used);
  } finally { fs.closeSync(fd); }
}

function formattingMarks(text) {
  const visible = text.replace(/\u{1F3F4}[\u{E0061}-\u{E007A}]{2,8}\u{E007F}/gu, "");
  const marks = visible.match(/[\u00ad\u200b\u202a-\u202e\u2066-\u2069\ufeff\u{e0000}-\u{e007f}]/gu) || [];
  for (const match of visible.matchAll(/(?<=[A-Za-z0-9])[\u200c\u200d](?=[A-Za-z0-9])/gu)) marks.push(match[0]);
  return [...new Set(marks)].map(mark => "U+" + mark.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"));
}

function documentWarnings(doc) {
  const report = [];
  function inspect(path, value, copy) {
    for (const text of Array.isArray(value) ? value : [value]) {
      if (typeof text !== "string") continue;
      for (const codepoint of formattingMarks(text)) report.push({ path, reason: "Review formatting character", codepoint });
      if (copy && /[|;&\r\n]/.test(text)) report.push({ path, reason: "Review copy field syntax" });
    }
  }
  inspect("list.title", doc.list.title); inspect("list.description", doc.list.description);
  doc.sections.forEach((section, i) => inspect("sections[" + i + "].title", section.title));
  doc.items.forEach((item, i) => {
    const path = "items[" + i + "].";
    for (const key of ["name", "description", "aliases"]) inspect(path + key, item[key]);
    for (const [key, value] of Object.entries(item.fields || {}))
      inspect(path + "fields." + key, value, doc.fields[key].display === "copy");
  });
  return report;
}

// Plain text from inline Markdown: images and HTML go, links keep their text.
function plain(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// A heading's title without leading symbols such as emoji or a trailing count "(72)".
function headingTitle(text) {
  return plain(text).replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s*\(\d+\)\s*$/, "").trim();
}

function slug(text) {
  return text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
}

// The link at the start of text, allowing brackets in its name ("[Un]MuteMic").
function leadingLink(text) {
  const start = text.replace(/^(\*\*|__)/, "");
  const offset = text.length - start.length;
  if (start[0] !== "[") return null;
  let depth = 0, end = -1;
  for (let i = 0; i < start.length; i++) {
    if (start[i] === "[") depth++;
    else if (start[i] === "]" && --depth === 0) { end = i; break; }
  }
  if (end === -1 || start[end + 1] !== "(") return null;
  const close = start.indexOf(")", end + 2);
  if (close === -1) return null;
  const destination = start.slice(end + 2, close);
  const parsed = /^<?([^<>\s]+)>?(?: +"[^"]*"| +'[^']*')?$/.exec(destination);
  const url = parsed ? parsed[1] : "";
  return { name: plain(start.slice(1, end)), url, rest: start.slice(close + 1).replace(/^(\*\*|__)/, ""), length: offset + close + 1 };
}

function isWebUrl(url) {
  return safeUrl(url) !== null;
}

// Entries are top-level list items, "- [name](url) - description", and table
// rows, "| [name](url) | description |". Sections come from headings; an item
// belongs to the deepest heading above it. Relative and anchor links, such as a
// table of contents, are skipped.
function importMarkdown(markdown, list, options = {}) {
  const report = [];
  const fields = {};
  let base = null;
  if (options.baseUrl) {
    if (!safeUrl(options.baseUrl)) throw Error("Expected a web base URL");
    base = new URL(options.baseUrl);
    if (!isWebUrl(base.href)) throw Error("Expected an HTTP(S) base URL");
  }
  if (Buffer.byteLength(markdown) > SOURCE_BYTES) throw Error("README exceeds 8 MiB.");
  const sections = [], items = new Map(), stack = [], headingCounts = new Map();
  const counts = { entries: 0, skipped: 0 };
  const matches = names => names && stack.some(({ section }) => names.includes(section.title) || names.includes(section.id));
  let fenced = false;
  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    function skipped(target, reason) {
      counts.skipped++;
      report.push({ line: index + 1, target, reason });
    }
    if (line.length > 32768) throw Error("README line exceeds 32768 characters.");
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    // Joining controls are meaningful in writing systems and emoji. Report suspicious occurrences in context.
    for (const codepoint of formattingMarks(line))
      report.push({ line: index + 1, reason: "Review formatting character", codepoint });
    let heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading && options.emphasisSections) {
      const emphasis = /^(\*\*|__|\*|_)([^*_]+)\1$/.exec(line.trim());
      const parent = stack[stack.length - (stack[stack.length - 1]?.emphasis ? 2 : 1)];
      if (emphasis && parent && matches(options.emphasisSections)) {
        if (stack[stack.length - 1].emphasis) stack.pop();
        heading = [null, "#".repeat(parent.level + 1), emphasis[2]];
        heading.emphasis = true;
      }
    }
    if (heading) {
      const level = heading[1].length, title = headingTitle(heading[2]);
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      if (!title) continue;
      const parent = stack.length ? stack[stack.length - 1].section : null;
      let id = (parent ? parent.id + "/" : "") + slug(title);
      const occurrence = (headingCounts.get(id) || 0) + 1;
      headingCounts.set(id, occurrence);
      if (occurrence > 1) id += "~" + occurrence;
      if (sections.length >= 4096) throw Error("README exceeds 4096 headings.");
      const section = { id, title, parent, used: false };
      sections.push(section);
      stack.push({ level, section, emphasis: !!heading.emphasis });
      continue;
    }
    let body = null, description = "";
    const bullet = /^ {0,3}[-*+]\s+(.*)$/.exec(line);
    const row = /^\s*\|(.*)\|\s*$/.exec(line);
    if (bullet) body = bullet[1];
    else if (row) {
      const cells = row[1].split("|").map(c => c.trim());
      body = cells[0];
      description = cells.slice(1).filter(c => !/^:?-+:?$/.test(c)).join(" ");
    }
    if (body === null) continue;
    const link = leadingLink(body);
    if (!link) continue;
    if ((options.includeSections && !matches(options.includeSections)) || matches(options.excludeSections)) continue;
    let instructions;
    if (!isWebUrl(link.url)) {
      if (!safeUrl(link.url, "https://relative.invalid/")) { skipped(link.url, "Invalid destination"); continue; }
      if (!link.url || /^[#?\/\\]|^[a-z][a-z0-9+.-]*:/i.test(link.url)) {
        skipped(link.url, "Navigation or unsupported target"); continue;
      }
      const resolved = options.resolve ? options.resolve(link.url) : base ? { url: safeUrl(link.url, base.href) } : null;
      if (!resolved || !isWebUrl(resolved.url)) { skipped(link.url, options.resolve ? "Target absent at revision" : "Relative target"); continue; }
      link.url = resolved.url;
      instructions = resolved.instructions;
    }
    // Badges and HTML may sit between the link and its separator.
    if (bullet) description = link.rest.replace(/^(?:\s*(?:!\[[^\]]*\]\([^)]*\)|<[^>]+>))*/, "")
      .replace(/^\s*(?:[-–—:]\s*)?/, "");
    const current = stack.length ? stack[stack.length - 1].section : null;
    if (!current || !link.name) { skipped(link.url, "Missing section or name"); continue; }
    counts.entries++;
    let id;
    try { id = normalizeUrl(link.url); } catch (_) { skipped(link.url, "Invalid URL"); continue; }
    current.used = true;
    const item = items.get(id);
    if (item) { if (!item.sections.includes(current.id)) item.sections.push(current.id); }
    const record = item || { id, name: link.name, url: link.url, description: plain(description), sections: [current.id] };
    if (instructions) {
      fields.instructions = { type: "string", label: "Skill instructions", meaning: "Verified SKILL.md at the source revision.", display: "link" };
      record.fields = { instructions };
    }
    items.set(id, record);
  }
  // Keep sections that hold items, and the ancestors of those sections.
  const kept = new Set();
  for (const section of sections) {
    if (!section.used) continue;
    for (let s = section; s; s = s.parent) kept.add(s);
  }
  return {
    doc: {
      webmcplet: VERSION,
      list: list,
      sections: sections.filter(s => kept.has(s)).map(s => {
        const out = { id: s.id, title: s.title };
        if (s.parent) out.parent = s.parent.id;
        return out;
      }),
      fields,
      items: [...items.values()]
    },
    report,
    counts: { entries: counts.entries, items: items.size, skipped: counts.skipped }
  };
}

module.exports = { documentWarnings, readSource, importMarkdown, leadingLink, headingTitle, plain };
