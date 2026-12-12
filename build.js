import {
  readdirSync,
  lstatSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { marked } from "marked";
import { languages, categories, articles } from "./catalog.js";
import assert from "node:assert/strict";
const repo = "https://github.com/Freedoom88/UNREAL-KNOWLEDGE-BASE-PUBLIC";
const read = (p) => readFileSync(p, "utf8");
// Fail closed if unexpected files could be shipped by the static host.
const outputs = new Set();
function dest(file) {
  assert(/^[a-zA-Z0-9_-]+[.][a-z0-9]+$/.test(file));
  outputs.add(file);
  return "dist/" + file;
}
const write = (file, data) => writeFileSync(dest(file), data);
mkdirSync("dist", { recursive: true });
assert(lstatSync("dist").isDirectory());
const existing = readdirSync("dist", { withFileTypes: true });
assert(
  existing.every((entry) => entry.isFile()),
  "Use a clean dist directory without links or subdirectories",
);
const notices = [
  read("LICENSE"),
  read("LICENSES/CC-BY-4.0.txt"),
  read("THIRD_PARTY.md"),
  read("LICENSES/Feather-MIT.txt"),
];
for (const f of ["style.css", "client.js", "layers.svg"])
  copyFileSync("web/" + f, dest(f));
for (const pkg of [
  "lucide-static",
  "@fontsource-variable/inter",
  "@fontsource/ibm-plex-mono",
]) {
  const name = pkg.split("/").pop();
  const root = "node_modules/" + pkg + "/";
  notices.push(name + "\n" + read(root + "LICENSE"));
  copyFileSync(root + "LICENSE", dest(name + "-LICENSE.txt"));
  if (name === "lucide-static") continue;
  for (const lang of ["latin", "cyrillic"]) {
    const file =
      name +
      "-" +
      lang +
      "-" +
      (name === "inter" ? "wght" : "500") +
      "-normal.woff2";
    copyFileSync(root + "files/" + file, dest(file));
  }
}
write("licenses.txt", notices.join("\n\n"));
const icon = (n) =>
  read("node_modules/lucide-static/icons/" + n + ".svg").replace(
    "<svg",
    '<svg aria-hidden="true"',
  );
const logo =
  '<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="currentColor" d="M1 10 18 1l17 9-17 9zM1 15l17 9 17-9v5l-17 9-17-9zm0 10 17 9 17-9v4l-17 9-17-9z" transform="scale(.95)"/></svg>';
const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const production = process.env.VERCEL_ENV === "production";
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const base =
  process.env.VERCEL_ENV === "preview"
    ? undefined
    : process.env.SITE_URL ||
      (production && domain ? "https://" + domain + "/" : undefined);
if (production) assert(base, "Production requires a canonical origin");
if (base) {
  const u = new URL(base);
  assert(
    u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      base.endsWith("/"),
    "SITE_URL must be an HTTPS directory ending in /",
  );
}
const sitemap = [];
const langs = Object.keys(languages);
const page = (l, id) =>
  id ? l + "-" + id + ".html" : l === langs[0] ? "index.html" : l + ".html";
assert.equal(new Set(articles.map((a) => a.id)).size, articles.length);
for (const [l, t] of Object.entries(languages)) {
  function render(content, id, heading = t.seoTitle, description = t.subtitle) {
    const absolute = (k) =>
      new URL(page(k, id) === "index.html" ? "./" : page(k, id), base).href;
    if (base) sitemap.push(escapeHtml(absolute(l)));
    const href = (k) => escapeHtml(base ? absolute(k) : page(k, id));
    const links = [...langs, "x-default"]
      .map(
        (k) =>
          `<link rel="alternate" hreflang="${k.toLowerCase()}" href="${href(k === "x-default" ? langs[0] : k)}">`,
      )
      .join("\n");
    const title = escapeHtml(heading + " · UNREAL LAB");
    write(
      page(l, id),
      `<!doctype html><html lang="${l.toLowerCase()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="layers.svg"><title>${title}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="${id ? "article" : "website"}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:site_name" content="UNREAL LAB">
<link rel="license" href="licenses.txt">
${base ? `<link rel="canonical" href="${href(l)}"><meta property="og:url" content="${href(l)}">` : '<meta name="robots" content="noindex">'}
${links}
<link rel="stylesheet" href="style.css"><script defer src="client.js"></script></head><body>
<header><nav><a class="brand" href="${page(l)}">${logo}UNREAL LAB</a>
<div class="langs">${langs.map((k) => `<a lang="${k.toLowerCase()}" hreflang="${k.toLowerCase()}" title="${languages[k].name}" ${k === l ? 'aria-current="true"' : ""} href="${page(k, id)}">${k}</a>`).join("")}</div>
<a class="github" href="${repo}" aria-label="GitHub">${icon("github")}<span>GitHub</span>${icon("arrow-up-right")}</a></nav></header>
<main>${content}</main><footer lang="en"><div>${logo}Built out of curiosity. Shared with kindness.<small>© 2026 UNREAL LAB · <a href="licenses.txt">MIT / CC BY 4.0</a></small></div></footer></body></html>`,
    );
  }
  const cards = articles.map((a) => {
    assert(
      /^UNREAL-KB-[0-9]{4,}$/.test(a.id) &&
        /^[a-zA-Z0-9_-]+[.]md$/.test(a.file) &&
        /^[a-z0-9-]+$/.test(a.icon),
    );
    const md = read(l + "/" + a.file).replaceAll("\r\n", "\n");
    assert(categories[a.category][l]);
    const meta = `<div class="meta"><b>${a.id}</b><span>${categories[a.category][l]}</span></div>`;
    const toc = [];
    const tokens = marked.lexer(md);
    marked.walkTokens(tokens, (token) => {
      assert(
        !["table", "hr", "blockquote"].includes(token.type),
        "Unexpected article content",
      );
      if (token.type === "code")
        assert(/^\w+$/.test(token.lang || ""), "Specify a code language");
      assert(
        !["html", "image"].includes(token.type),
        "Raw HTML and embedded images are disabled in articles",
      );
      if (token.type === "link") {
        const u = new URL(token.href);
        assert(
          u.protocol === "https:" && !u.username && !u.password,
          "Expected HTTPS source without credentials",
        );
      }
    });
    const blocks = tokens.filter((t) => t.type !== "space");
    const [heading, problem, intro, solution, steps, source] = blocks;
    const labels =
      l === "RU" ? ["Проблема", "Решение"] : ["Problem", "Solution"];
    const plain = (t) => t.tokens.length === 1 && t.tokens[0].type === "text";
    assert(
      (blocks.length === 5 ||
        (blocks.length === 6 &&
          source.type === "paragraph" &&
          source.tokens.length === 1 &&
          source.tokens[0].type === "link")) &&
        heading.depth === 1 &&
        plain(heading) &&
        problem.depth === 2 &&
        problem.text === labels[0] &&
        intro.type === "paragraph" &&
        plain(intro) &&
        Array.from(
          new Intl.Segmenter(l, { granularity: "sentence" }).segment(
            intro.text,
          ),
        ).length <= 3 &&
        solution.depth === 2 &&
        solution.text === labels[1] &&
        steps.type === "list" &&
        steps.ordered &&
        steps.start === 1 &&
        !/\b(?:PASS|PENDING)\b/.test(md),
      "Follow the editorial template: " + a.file,
    );
    const title = heading.text;
    const desc = intro.text;
    const content = marked
      .parser(tokens.slice(1))
      .replace(/<h2>(.*?)<\/h2>/g, (_, s) => {
        const anchor = "s" + toc.length;
        toc.push(`<a href="#${anchor}">${s}</a>`);
        return `<h2 id="${anchor}">${s}</h2>`;
      })
      .replace(
        /<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g,
        (_, lang, code) =>
          `<section><div>${lang}<button data-done="${t.done}" data-manual="${t.manual}">${icon("copy")}<span>${t.copy}</span></button></div><pre><code>${code.trimEnd()}</code></pre></section>`,
      );
    render(
      `<article><a class="back" href="${page(l)}">${icon("arrow-left")}${t.home}</a><h1>${escapeHtml(title)}</h1>
 <div class="reading"><div>${content}</div><aside><strong>${t.contents}</strong>${toc.join("")}<a class="source" href="${a.published ? repo + "/blob/main/" + l + "/" + a.file : repo}">${t.source}${icon("arrow-up-right")}</a></aside></div></article>`,
      a.id,
      title,
      desc,
    );
    return `<a class="card" data-category="${a.category}" href="${page(l, a.id)}"><div class="tile">${icon(a.icon)}</div><div>${meta}<h2>${escapeHtml(title)}</h2><p>${escapeHtml(desc)}</p><div class="tags">${a.tags.map((s) => `<span>${escapeHtml(s)}</span>`).join("")}<time>${icon("calendar-days")}${a.updated}</time></div></div><i>${icon("arrow-right")}</i></a>`;
  });
  render(`<div class="hero"><img src="layers.svg" alt=""><div class="eyebrow">${icon("book-open")} UNREAL LAB / KB</div><h1>${t.home}<span>.</span></h1><p>${t.subtitle}</p></div>
<div class="filters"><label>${icon("search")}<input type="search" aria-label="${t.search}" placeholder="${t.search}" data-short="${t.shortSearch}"><kbd>/</kbd></label><label>${icon("list-filter")}<select aria-label="${t.all}"><option value="">${t.all}</option>${Object.entries(
    categories,
  )
    .map(([v, s]) => `<option value="${v}">${s[l]}</option>`)
    .join("")}</select>${icon("chevron-down")}</label></div>
<h2 class="count" aria-live="polite">${t.articles} <output>${cards.length}</output></h2>${cards.join("")}<div hidden id="empty">${t.empty}<button>${t.reset}</button></div>`);
}

write(
  "robots.txt",
  base
    ? "User-agent: *\nAllow: /\nSitemap: " +
        new URL("sitemap.xml", base).href +
        "\n"
    : "User-agent: *\nDisallow: /\n",
);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((loc) => `  <url><loc>${loc}</loc></url>`).join("\n")}
</urlset>\n`,
);
assert(
  existing.every((entry) => outputs.has(entry.name)),
  "Unexpected files in dist. Build from a clean checkout.",
);
