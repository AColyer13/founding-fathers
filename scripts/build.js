#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const WIKI_DIR = path.join(ROOT, "research", "wiki");
const SITE_SRC = path.join(ROOT, "site");
const OUT_DIR = path.join(ROOT, "_site");

const PAGE_KINDS = ["sources", "concepts", "entities", "syntheses"];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g;

const FORBIDDEN_OUTPUT = [
  "research/lab",
  "findings-log.md",
  "program.md",
  "wiki/log.md",
  "research/wiki/log.md",
  "findings.tsv",
  "research/AGENTS.md",
  "research/CLAUDE.md",
];

const ALLOWED_FILES = new Set([
  ".nojekyll",
  "index.html",
  "404.html",
  "favicon.svg",
  "css/styles.css",
  "js/app.js",
  "data/site.json",
]);

const FOUNDERS = [
  {
    slug: "george-washington",
    name: "George Washington",
    role: "Farewell Address, Spanish treaty papers, and the party warning",
  },
  {
    slug: "alexander-hamilton",
    name: "Alexander Hamilton",
    role: "Public credit, Federalist No. 70, and Federalist No. 78",
  },
  {
    slug: "thomas-jefferson",
    name: "Thomas Jefferson",
    role: "Notes on Virginia, the Danbury letter, and the 1789 and 1803 letters",
  },
  {
    slug: "james-madison",
    name: "James Madison",
    role: "Federalist No. 10, the 1804 letter, and the nineteen-year copies",
  },
];

const RELATED_PEOPLE = [
  { slug: "timothy-pickering", name: "Timothy Pickering" },
  { slug: "martinez-de-yrujo", name: "Martínez de Yrujo" },
];

const PAIRINGS = [
  {
    slug: "farewell-address-and-north-atlantic-treaty",
    question: 1,
    title: "Permanent alliances",
    dek: "Washington’s Farewell sentences on alliances and military establishments, set beside the North Atlantic Treaty of 1949.",
    founders: ["george-washington"],
    themes: ["permanent-alliances", "overgrown-military-establishments"],
    left: {
      kicker: "Founder writing",
      heading: "Washington, Farewell Address, 1796",
      sources: ["washington-farewell-address-1796"],
      hints: ["alliance", "military", "defensive", "foreign", "commercial"],
    },
    right: {
      kicker: "Later instrument",
      heading: "North Atlantic Treaty, 4 April 1949",
      sources: ["north-atlantic-treaty-1949"],
      hints: ["article 5", "article 13", "attack", "armed force", "denunciation"],
    },
  },
  {
    slug: "public-credit-and-fourteenth-amendment-debt",
    question: 2,
    title: "Public credit and the public debt",
    dek: "Hamilton’s 1790 report on funding, discrimination, and assumption, set beside Section 4 of the Fourteenth Amendment.",
    founders: ["alexander-hamilton"],
    themes: ["national-debt", "assumption-of-state-debts"],
    left: {
      kicker: "Founder writing",
      heading: "Hamilton, Report on Public Credit, 1790",
      sources: ["hamilton-report-on-public-credit"],
      hints: ["discrimination", "assumption", "blessing", "debt", "prodigality"],
    },
    right: {
      kicker: "Later instrument",
      heading: "Fourteenth Amendment, Section 4",
      sources: ["fourteenth-amendment", "seward-fourteenth-amendment-certificates-1868"],
      hints: ["section 4", "public debt", "insurrection", "certificate", "july 1868"],
    },
  },
  {
    slug: "slavery-notes-and-reconstruction-amendments",
    question: 3,
    title: "Slavery and emancipation",
    dek: "Jefferson’s Query XVIII, set beside Section 1 of the Thirteenth Amendment and Section 1 of the Fourteenth.",
    founders: ["thomas-jefferson"],
    themes: ["slavery-and-emancipation"],
    left: {
      kicker: "Founder writing",
      heading: "Jefferson, Notes on the State of Virginia, Query XVIII",
      sources: ["notes-on-virginia-query-xviii"],
      hints: ["slavery", "emancipation", "master", "unhappy influence", "amor"],
    },
    right: {
      kicker: "Later instrument",
      heading: "Thirteenth and Fourteenth Amendments, Section 1",
      sources: ["thirteenth-amendment", "fourteenth-amendment"],
      hints: ["section 1", "slavery", "involuntary", "equal protection", "due process", "citizens"],
    },
  },
  {
    slug: "faction-and-spirit-of-party",
    question: 4,
    title: "Faction and the spirit of party",
    dek: "Madison’s definition of faction in Federalist No. 10, set beside Washington’s Farewell warning about party.",
    founders: ["james-madison", "george-washington"],
    themes: ["faction", "spirit-of-party"],
    left: {
      kicker: "Founder writing",
      heading: "Madison, Federalist No. 10",
      sources: ["federalist-no-10"],
      hints: ["faction", "party", "parties"],
    },
    right: {
      kicker: "Founder writing",
      heading: "Washington, Farewell Address, 1796",
      sources: ["washington-farewell-address-1796"],
      hints: ["party", "parties", "spirit"],
    },
  },
  {
    slug: "judicial-duty-and-marbury",
    question: 5,
    title: "Statute, Constitution, and judicial duty",
    dek: "Hamilton’s rule in Federalist No. 78, set beside the opinion of the Court in Marbury v. Madison (1803).",
    founders: ["alexander-hamilton", "james-madison", "thomas-jefferson"],
    themes: ["judicial-review"],
    left: {
      kicker: "Founder writing",
      heading: "Hamilton, Federalist No. 78, 1788",
      sources: ["federalist-no-78"],
      hints: ["constitution", "statute", "judicial", "court", "manifest"],
    },
    right: {
      kicker: "Later instrument",
      heading: "Marbury v. Madison, 1803",
      sources: ["marbury-v-madison"],
      hints: ["law is", "constitution", "ordinary act", "discharged", "mandamus"],
    },
  },
  {
    slug: "executive-energy-and-war-authorizations",
    question: 6,
    title: "Energy in the executive",
    dek: "Hamilton’s Federalist No. 70, set beside the 1941 declaration against Japan and Public Law 107-40.",
    founders: ["alexander-hamilton"],
    themes: ["energy-in-the-executive"],
    left: {
      kicker: "Founder writing",
      heading: "Hamilton, Federalist No. 70",
      sources: ["federalist-no-70"],
      hints: ["energy", "executive", "unity", "one person", "plural"],
    },
    right: {
      kicker: "Later instrument",
      heading: "War authorizations, 1941 and 2001",
      sources: [
        "joint-resolution-war-japan-1941",
        "authorization-for-use-of-military-force-2001",
      ],
      hints: ["japan", "force", "president", "war", "2001", "1941", "declare"],
    },
  },
  {
    slug: "wall-of-separation-and-everson",
    question: 7,
    title: "A wall of separation",
    dek: "Jefferson’s 1802 Danbury sentence, the First Amendment, and the 1947 Everson opinion that invokes the metaphor.",
    founders: ["thomas-jefferson"],
    themes: ["wall-of-separation"],
    left: {
      kicker: "Founder writing",
      heading: "Jefferson to the Danbury Baptists, 1802",
      sources: ["jefferson-danbury-letter-1802", "jefferson-danbury-manuscript-1802"],
      hints: ["wall", "church", "danbury", "legitimate", "legislative"],
    },
    right: {
      kicker: "Later instrument",
      heading: "First Amendment and Everson, 1947",
      sources: ["bill-of-rights-amendment-i", "everson-v-board-of-education"],
      hints: ["amendment i", "establishment", "exercise", "wall", "everson", "jersey"],
    },
  },
  {
    slug: "article-v-and-nineteen-year-term",
    question: 8,
    title: "Amendment and a generation’s laws",
    dek: "Article V’s proposal and ratification thresholds, set beside Jefferson’s 1789 letters on a generation’s term and his 1803 Louisiana doubt.",
    founders: ["thomas-jefferson", "james-madison"],
    themes: ["written-constitution", "generational-limit-on-laws"],
    left: {
      kicker: "Founding instrument",
      heading: "Constitution, Article V",
      sources: ["constitution-article-v"],
      hints: ["two thirds", "three fourths", "article v", "1808", "suffrage"],
    },
    right: {
      kicker: "Founder writing",
      heading: "Jefferson, 1789 and 1803",
      sources: [
        "jefferson-to-madison-1789",
        "jefferson-to-madison-1789-manuscript",
        "jefferson-to-nicholas-1803",
      ],
      hints: ["19", "34", "generation", "constitution", "blank paper", "louisiana", "years"],
    },
  },
];

const LATER_SOURCES = new Set([
  "authorization-for-use-of-military-force-2001",
  "everson-v-board-of-education",
  "fourteenth-amendment",
  "jackson-madison-death-message-1836",
  "joint-resolution-war-japan-1941",
  "marbury-v-madison",
  "north-atlantic-treaty-1949",
  "reynolds-v-united-states",
  "seward-fourteenth-amendment-certificates-1868",
  "thirteenth-amendment",
]);

const FOUNDER_WRITINGS = new Set([
  "washington-farewell-address-1796",
  "hamilton-report-on-public-credit",
  "federalist-no-10",
  "federalist-no-70",
  "federalist-no-78",
  "notes-on-virginia-query-xiv",
  "notes-on-virginia-query-xviii",
  "jefferson-danbury-letter-1802",
  "jefferson-danbury-manuscript-1802",
  "jefferson-to-barrow-1815",
  "jefferson-to-gem-1789",
  "jefferson-to-madison-1789",
  "jefferson-to-madison-1789-manuscript",
  "jefferson-to-nicholas-1803",
  "madison-to-jefferson-1804",
  "madison-to-trist-1826",
  "constitution-article-v",
  "bill-of-rights-amendment-i",
  "washington-mount-vernon-letters-1796-08",
  "washington-speech-1796-12-07",
  "washington-to-pickering-1796-08-08",
]);

function fail(message) {
  console.error("build error: " + message);
  process.exitCode = 1;
}

function readUtf8(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function rmDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) {
    return { data: {}, body: raw };
  }
  const end = raw.indexOf("\n---", 4);
  if (end === -1) {
    return { data: {}, body: raw };
  }
  const block = raw.slice(4, end).replace(/\r/g, "");
  const body = raw.slice(end + 4).replace(/^\r?\n/, "");
  const data = {};
  let currentKey = null;
  for (const line of block.split("\n")) {
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(listItem[1].trim());
      continue;
    }
    const pair = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!pair) continue;
    currentKey = pair[1];
    const value = pair[2].trim();
    data[currentKey] = value === "" ? [] : value;
  }
  return { data, body };
}

function headingId(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function renderInline(text, pagesBySlug, collectedLinks) {
  const codes = [];
  let out = String(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = "\u0000CODE" + codes.length + "\u0000";
    codes.push("<code>" + escapeHtml(code) + "</code>");
    return token;
  });

  out = escapeHtml(out);

  out = out.replace(WIKI_LINK_RE, (full, inner) => {
    const slug = inner.trim();
    if (SLUG_RE.test(slug) && pagesBySlug.has(slug)) {
      collectedLinks.add(slug);
      const title = pagesBySlug.get(slug).title;
      return (
        '<a class="wiki-link" href="#/page/' +
        slug +
        '">' +
        escapeHtml(title) +
        "</a>"
      );
    }
    return full;
  });

  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    (_, label, href) =>
      '<a href="' +
      href +
      '" rel="noopener noreferrer">' +
      label +
      "</a>"
  );

  out = out.replace(
    /(^|[\s(])((https?:\/\/)[^\s<]+[^\s<.,;:)"'])/g,
    (_, lead, href) =>
      lead +
      '<a href="' +
      href +
      '" rel="noopener noreferrer">' +
      href +
      "</a>"
  );

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");

  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, index) => codes[Number(index)]);
  return out;
}

function isTableDivider(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderMarkdown(markdown, pagesBySlug, collectedLinks) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;

  function flushParagraph(buffer) {
    if (!buffer.length) return;
    html.push("<p>" + renderInline(buffer.join(" "), pagesBySlug, collectedLinks) + "</p>");
    buffer.length = 0;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      html.push("<hr>");
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const inner = renderInline(heading[2].trim(), pagesBySlug, collectedLinks);
      const id = headingId(heading[2]);
      html.push(
        "<h" +
          level +
          (id ? ' id="' + id + '"' : "") +
          ">" +
          inner +
          "</h" +
          level +
          ">"
      );
      i += 1;
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      html.push('<div class="table-wrap"><table>');
      html.push("<thead><tr>");
      for (const header of headers) {
        html.push("<th>" + renderInline(header, pagesBySlug, collectedLinks) + "</th>");
      }
      html.push("</tr></thead><tbody>");
      for (const row of rows) {
        html.push("<tr>");
        for (let c = 0; c < headers.length; c += 1) {
          html.push("<td>" + renderInline(row[c] || "", pagesBySlug, collectedLinks) + "</td>");
        }
        html.push("</tr>");
      }
      html.push("</tbody></table></div>");
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      html.push(
        "<blockquote><p>" +
          renderInline(quote.join(" "), pagesBySlug, collectedLinks) +
          "</p></blockquote>"
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      html.push("<ul>");
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const item = lines[i].replace(/^\s*[-*]\s+/, "");
        html.push("<li>" + renderInline(item, pagesBySlug, collectedLinks) + "</li>");
        i += 1;
      }
      html.push("</ul>");
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      html.push("<ol>");
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const item = lines[i].replace(/^\s*\d+\.\s+/, "");
        html.push("<li>" + renderInline(item, pagesBySlug, collectedLinks) + "</li>");
        i += 1;
      }
      html.push("</ol>");
      continue;
    }

    const paragraph = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s+/.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^---+$/.test(lines[i].trim()) &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    flushParagraph(paragraph);
  }

  return html.join("\n");
}

function extractTitle(body, fallback) {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function firstParagraph(body) {
  const lines = body.split("\n");
  const bits = [];
  let started = false;
  for (const line of lines) {
    if (!started) {
      if (!line.trim() || line.startsWith("#") || line.startsWith("Evidence status:")) continue;
      started = true;
    }
    if (!line.trim()) break;
    if (line.startsWith("#") || line.startsWith("|") || line.startsWith("- ")) break;
    bits.push(line.trim());
  }
  return bits.join(" ").replace(/\[\[([^\]]+)\]\]/g, "$1").slice(0, 280);
}

function parseIndexSummaries(indexBody) {
  const summaries = {};
  for (const line of indexBody.split("\n")) {
    const match = line.match(/^- \[([^\]]+)\]\s+[—-]\s+(.*)$/) ||
      line.match(/^- \[\[([^\]]+)\]\]\s+[—-]\s+(.*)$/);
    if (match) summaries[match[1]] = match[2].trim();
  }
  return summaries;
}

function extractPassages(markdown) {
  const passages = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let currentClaim = null;
  let locator = "";
  let legacyStatus = "";

  for (let i = 0; i < lines.length; i += 1) {
    const claimHead = lines[i].match(/^###\s+(F\d+)\s*$/);
    if (claimHead) {
      currentClaim = claimHead[1];
      locator = "";
      legacyStatus = "";
      continue;
    }
    const loc = lines[i].match(/^- Locator:\s*(.+)$/);
    if (loc) locator = loc[1].trim();
    const status = lines[i].match(/^- Legacy status:\s*(.+)$/);
    if (status) legacyStatus = status[1].trim();

    if (lines[i].startsWith("> ")) {
      passages.push({
        kind: legacyStatus === "dropped" ? "dropped" : "legacy",
        claimId: currentClaim,
        locator,
        text: lines[i].slice(2).trim(),
      });
    }

    if (lines[i].startsWith("KEEP.")) {
      passages.push({
        kind: "keep",
        claimId: currentClaim,
        locator: "",
        text: lines[i].replace(/^KEEP\.\s*/, "").trim(),
      });
    }
    if (lines[i].startsWith("DROP.")) {
      passages.push({
        kind: "drop",
        claimId: currentClaim,
        locator: "",
        text: lines[i].replace(/^DROP\.\s*/, "").trim(),
      });
    }
  }
  return passages;
}

function displayPassages(passages, hints) {
  const keep = passages.filter((item) => item.kind === "keep");
  const pool = keep.length ? keep : passages.filter((item) => item.kind === "legacy");
  if (!hints || !hints.length) return pool;
  const filtered = pool.filter((item) => {
    const hay = (item.text + " " + (item.locator || "")).toLowerCase();
    return hints.some((hint) => hay.includes(hint.toLowerCase()));
  });
  return filtered.length ? filtered : pool;
}

function withheldPassages(passages) {
  return passages.filter((item) => item.kind === "dropped" || item.kind === "drop");
}

function classifySource(slug) {
  if (LATER_SOURCES.has(slug)) return "later-instrument";
  if (FOUNDER_WRITINGS.has(slug)) return "founder-writing";
  return "documentary-record";
}

function yearsFromSlug(slug) {
  const years = slug.match(/(?:^|-)((?:17|18|19|20)\d{2})(?:-|$)/g);
  if (!years) return [];
  return years.map((item) => item.replace(/-/g, ""));
}

function foundersForPage(page) {
  const found = new Set();
  const hay = (page.slug + " " + page.title + " " + page.text).toLowerCase();
  if (page.slug === "george-washington" || hay.includes("washington") || hay.includes("farewell")) {
    found.add("george-washington");
  }
  if (
    page.slug === "alexander-hamilton" ||
    hay.includes("hamilton") ||
    page.slug === "federalist-no-70" ||
    page.slug === "federalist-no-78"
  ) {
    found.add("alexander-hamilton");
  }
  if (
    page.slug === "thomas-jefferson" ||
    hay.includes("jefferson") ||
    page.slug.startsWith("notes-on-virginia")
  ) {
    found.add("thomas-jefferson");
  }
  if (
    page.slug === "james-madison" ||
    hay.includes("madison") ||
    page.slug === "federalist-no-10"
  ) {
    found.add("james-madison");
  }
  if (page.links.includes("george-washington")) found.add("george-washington");
  if (page.links.includes("alexander-hamilton")) found.add("alexander-hamilton");
  if (page.links.includes("thomas-jefferson")) found.add("thomas-jefferson");
  if (page.links.includes("james-madison")) found.add("james-madison");
  return Array.from(found);
}

function themesForPage(page, conceptSlugs) {
  const themes = new Set();
  if (page.kind === "concept") themes.add(page.slug);
  for (const link of page.links) {
    if (conceptSlugs.has(link)) themes.add(link);
  }
  return Array.from(themes);
}

function loadWikiPages() {
  const pages = [];
  for (const kind of PAGE_KINDS) {
    const dir = path.join(WIKI_DIR, kind);
    if (!fs.existsSync(dir)) {
      throw new Error("missing wiki directory: " + kind);
    }
    const files = fs.readdirSync(dir).filter((name) => name.endsWith(".md")).sort();
    for (const file of files) {
      const raw = readUtf8(path.join(dir, file));
      const parsed = parseFrontmatter(raw);
      const slug = parsed.data.slug || file.replace(/\.md$/, "");
      pages.push({
        slug,
        kind: parsed.data.kind || kind.replace(/s$/, ""),
        folder: kind,
        file: path.join("research", "wiki", kind, file),
        evidenceStatus: parsed.data.evidence_status || "",
        claimIds: Array.isArray(parsed.data.claim_ids) ? parsed.data.claim_ids : [],
        body: parsed.body,
        raw,
      });
    }
  }
  return pages;
}

function copyFile(from, to) {
  ensureDir(path.dirname(to));
  fs.copyFileSync(from, to);
}

function walkFiles(dir, prefix) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? prefix + "/" + entry.name : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, rel));
    else out.push(rel);
  }
  return out;
}

function collectHtmlLinks(html) {
  const links = [];
  const re = /href="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) links.push(match[1]);
  return links;
}

function validate(site, pagesBySlug) {
  const errors = [];

  if (!site.pages.length) errors.push("parsed wiki entries are empty");
  for (const page of site.pages) {
    if (!page.slug || !page.title || !page.html || !page.text) {
      errors.push("empty parsed entry: " + (page.slug || "(missing slug)"));
    }
    if (!page.html.includes("<")) {
      errors.push("page html looks unrendered: " + page.slug);
    }
    if (/(^|\n)#{1,6}\s/.test(page.text) || page.html.includes("[[") && /\[\[[a-z0-9-]+\]\]/.test(page.html)) {
      errors.push("raw markdown artifact remains on " + page.slug);
    }
  }

  if (!site.pairings.length) errors.push("no pairings were built");
  for (const pairing of site.pairings) {
    if (!pairing.left.passages.length) {
      errors.push("pairing left column has no passages: " + pairing.slug);
    }
    if (!pairing.right.passages.length) {
      errors.push("pairing right column has no passages: " + pairing.slug);
    }
  }

  if (!site.founders.length) errors.push("founder list is empty");
  if (!site.themes.length) errors.push("theme list is empty");

  const knownRoutes = new Set([
    "#/",
    "#/pairings",
    "#/founders",
    "#/themes",
    "#/sources",
    "#/catalog",
    "#/method",
    "#/search",
  ]);

  for (const page of site.pages) {
    for (const slug of page.links) {
      if (!pagesBySlug.has(slug)) {
        errors.push("broken wiki link on " + page.slug + ": [[" + slug + "]]");
      }
    }
    for (const href of collectHtmlLinks(page.html)) {
      if (href.startsWith("#/page/")) {
        const slug = href.slice("#/page/".length);
        if (!pagesBySlug.has(slug)) {
          errors.push("broken internal page link on " + page.slug + ": " + href);
        }
      } else if (href.startsWith("#/") && !href.startsWith("#/page/") && !knownRoutes.has(href.split("?")[0])) {
        const pairing = href.match(/^#\/pairing\/([a-z0-9-]+)$/);
        const founder = href.match(/^#\/founder\/([a-z0-9-]+)$/);
        const theme = href.match(/^#\/theme\/([a-z0-9-]+)$/);
        if (pairing && !site.pairings.some((item) => item.slug === pairing[1])) {
          errors.push("broken pairing link: " + href);
        } else if (founder && !pagesBySlug.has(founder[1])) {
          errors.push("broken founder link: " + href);
        } else if (theme && !pagesBySlug.has(theme[1])) {
          errors.push("broken theme link: " + href);
        } else if (!pairing && !founder && !theme && !href.startsWith("#/search")) {
          errors.push("unknown internal hash link on " + page.slug + ": " + href);
        }
      } else if (href.startsWith("/") && !href.startsWith("//")) {
        errors.push("absolute path in page html: " + href);
      }
    }
  }

  const indexHtml = readUtf8(path.join(OUT_DIR, "index.html"));
  if (/(href|src)="\//.test(indexHtml)) {
    errors.push("index.html uses a root-absolute path");
  }
  if (!indexHtml.includes('href="./css/styles.css"') || !indexHtml.includes('src="./js/app.js"')) {
    errors.push("index.html is missing relative asset paths");
  }

  const outputFiles = walkFiles(OUT_DIR, "");
  if (!outputFiles.includes(".nojekyll")) errors.push("_site is missing .nojekyll");
  for (const file of outputFiles) {
    if (!ALLOWED_FILES.has(file)) {
      errors.push("output file is not allowlisted: " + file);
    }
    for (const banned of FORBIDDEN_OUTPUT) {
      if (file === banned || file.endsWith("/" + banned) || file.includes(banned)) {
        errors.push("forbidden path leaked into _site: " + file);
      }
    }
  }

  const leakedNames = ["findings-log.md", "program.md", "lab/prepare.py", "lab/train.py"];
  for (const file of outputFiles) {
    const contents = readUtf8(path.join(OUT_DIR, file));
    for (const name of leakedNames) {
      if (file.includes(name)) errors.push("forbidden filename in output: " + file);
    }
    if (file !== "data/site.json" && /research\/lab\//.test(contents)) {
      errors.push("lab path leaked into " + file);
    }
  }

  const siteJson = readUtf8(path.join(OUT_DIR, "data", "site.json"));
  if (!siteJson.trim()) errors.push("site.json is empty");
  if (/"slug":\s*"log"/.test(siteJson)) errors.push("wiki log leaked into site.json");

  return errors;
}

function build() {
  if (!fs.existsSync(WIKI_DIR)) {
    throw new Error("research/wiki is missing");
  }

  const rawPages = loadWikiPages();
  const indexRaw = readUtf8(path.join(WIKI_DIR, "index.md"));
  const indexParsed = parseFrontmatter(indexRaw);
  const summaries = parseIndexSummaries(indexParsed.body);

  const pagesBySlug = new Map();
  for (const page of rawPages) {
    pagesBySlug.set(page.slug, {
      slug: page.slug,
      title: extractTitle(page.body, page.slug),
    });
  }

  const conceptSlugs = new Set(
    rawPages.filter((page) => page.kind === "concept").map((page) => page.slug)
  );

  const renderedPages = [];
  for (const page of rawPages) {
    const links = new Set();
    const title = extractTitle(page.body, page.slug);
    const html = renderMarkdown(page.body, pagesBySlug, links);
    const text = stripTags(html);
    const passages = page.kind === "source" ? extractPassages(page.body) : [];
    const rendered = {
      slug: page.slug,
      kind: page.kind,
      folder: page.folder,
      title,
      summary: summaries[page.slug] || firstParagraph(page.body),
      evidenceStatus: page.evidenceStatus,
      claimIds: page.claimIds,
      html,
      text,
      links: Array.from(links).sort(),
      passages,
      category:
        page.kind === "source"
          ? classifySource(page.slug)
          : page.kind,
      years: yearsFromSlug(page.slug),
    };
    rendered.founders = foundersForPage(rendered);
    rendered.themes = themesForPage(rendered, conceptSlugs);
    renderedPages.push(rendered);
    pagesBySlug.set(page.slug, rendered);
  }

  const indexLinks = new Set();
  const indexHtml = renderMarkdown(indexParsed.body, pagesBySlug, indexLinks);

  const pairings = PAIRINGS.map((pairing) => {
    const leftPassages = [];
    const rightPassages = [];
    const withheld = [];
    for (const slug of pairing.left.sources) {
      const page = pagesBySlug.get(slug);
      if (!page) throw new Error("pairing source missing: " + slug);
      leftPassages.push(
        ...displayPassages(page.passages, pairing.left.hints).map((item) => ({
          ...item,
          source: slug,
          sourceTitle: page.title,
        }))
      );
      withheld.push(
        ...withheldPassages(page.passages).map((item) => ({ ...item, source: slug, sourceTitle: page.title }))
      );
    }
    for (const slug of pairing.right.sources) {
      const page = pagesBySlug.get(slug);
      if (!page) throw new Error("pairing source missing: " + slug);
      rightPassages.push(
        ...displayPassages(page.passages, pairing.right.hints).map((item) => ({
          ...item,
          source: slug,
          sourceTitle: page.title,
        }))
      );
      withheld.push(
        ...withheldPassages(page.passages).map((item) => ({ ...item, source: slug, sourceTitle: page.title }))
      );
    }
    const synthesis = pagesBySlug.get(pairing.slug);
    return {
      ...pairing,
      synthesisTitle: synthesis ? synthesis.title : pairing.title,
      synthesisSummary: synthesis ? synthesis.summary : pairing.dek,
      left: { ...pairing.left, passages: leftPassages },
      right: { ...pairing.right, passages: rightPassages },
      withheld,
    };
  });

  const founders = FOUNDERS.map((founder) => {
    const page = pagesBySlug.get(founder.slug);
    return {
      ...founder,
      title: page ? page.title : founder.name,
      summary: page ? page.summary : founder.role,
      writings: renderedPages
        .filter((item) => item.kind === "source" && item.founders.includes(founder.slug) && item.category === "founder-writing")
        .map((item) => item.slug),
      pairings: pairings.filter((item) => item.founders.includes(founder.slug)).map((item) => item.slug),
    };
  });

  const themes = renderedPages
    .filter((page) => page.kind === "concept")
    .map((page) => ({
      slug: page.slug,
      title: page.title,
      summary: page.summary,
      founders: page.founders,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

  const laterEvents = renderedPages
    .filter((page) => page.category === "later-instrument")
    .map((page) => ({
      slug: page.slug,
      title: page.title,
      summary: page.summary,
      years: page.years,
    }));

  const site = {
    meta: {
      title: "Founders & After",
      tagline: "What the American founders actually wrote, set beside later American events.",
      liveUrl: "https://acolyer13.github.io/founding-fathers/",
      method:
        "This site sets documentary sentences beside later instruments. It does not decide what a founder would have thought of a later event.",
    },
    pages: renderedPages.map((page) => ({
      slug: page.slug,
      kind: page.kind,
      folder: page.folder,
      title: page.title,
      summary: page.summary,
      evidenceStatus: page.evidenceStatus,
      claimIds: page.claimIds,
      html: page.html,
      text: page.text,
      links: page.links,
      category: page.category,
      years: page.years,
      founders: page.founders,
      themes: page.themes,
    })),
    index: {
      title: "Catalog",
      html: indexHtml,
      links: Array.from(indexLinks).sort(),
    },
    pairings,
    founders,
    relatedPeople: RELATED_PEOPLE,
    themes,
    laterEvents,
  };

  rmDir(OUT_DIR);
  ensureDir(OUT_DIR);
  ensureDir(path.join(OUT_DIR, "css"));
  ensureDir(path.join(OUT_DIR, "js"));
  ensureDir(path.join(OUT_DIR, "data"));

  copyFile(path.join(SITE_SRC, "index.html"), path.join(OUT_DIR, "index.html"));
  copyFile(path.join(SITE_SRC, "css", "styles.css"), path.join(OUT_DIR, "css", "styles.css"));
  copyFile(path.join(SITE_SRC, "js", "app.js"), path.join(OUT_DIR, "js", "app.js"));
  copyFile(path.join(SITE_SRC, "favicon.svg"), path.join(OUT_DIR, "favicon.svg"));
  fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "");
  fs.writeFileSync(
    path.join(OUT_DIR, "404.html"),
    [
      "<!DOCTYPE html>",
      '<html lang="en">',
      "<head>",
      '  <meta charset="utf-8">',
      '  <meta http-equiv="refresh" content="0; url=./">',
      "  <title>Founders &amp; After</title>",
      '  <link rel="canonical" href="./">',
      '  <script>location.replace("./" + location.hash);</script>',
      "</head>",
      "<body>",
      '  <p><a href="./">Founders &amp; After</a></p>',
      "</body>",
      "</html>",
      "",
    ].join("\n")
  );
  fs.writeFileSync(path.join(OUT_DIR, "data", "site.json"), JSON.stringify(site));

  const errors = validate(site, pagesBySlug);
  if (errors.length) {
    for (const error of errors) fail(error);
    throw new Error(errors.length + " validation error(s)");
  }

  console.log(
    "built _site with " +
      site.pages.length +
      " wiki pages, " +
      site.pairings.length +
      " pairings, " +
      site.founders.length +
      " founders, " +
      site.themes.length +
      " themes"
  );
}

try {
  build();
} catch (error) {
  fail(error && error.message ? error.message : String(error));
  process.exit(1);
}
