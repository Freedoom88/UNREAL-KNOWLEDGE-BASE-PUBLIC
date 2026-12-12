import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const root = mkdtempSync(join(tmpdir(), "kb-release-"));
const read = (file) => readFileSync(join(root, file), "utf8");
const write = (file, data) => writeFileSync(join(root, file), data);
function build(env = {}, expected) {
  const r = spawnSync(process.execPath, ["build.js"], {
    cwd: root,
    env: { SITE_URL: "https://example.org/kb/", ...env },
    encoding: "utf8",
  });
  if (expected) {
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, expected);
  } else assert.equal(r.status, 0, r.stderr);
}
try {
  for (const file of [
    "build.js",
    "catalog.js",
    "package.json",
    "web",
    "EN",
    "RU",
    "LICENSE",
    "LICENSES",
    "THIRD_PARTY.md",
  ])
    cpSync(file, join(root, file), { recursive: true });
  symlinkSync(resolve("node_modules"), join(root, "node_modules"), "junction");
  build();
  const sitemap = read("dist/sitemap.xml");
  for (const path of [
    "",
    "RU.html",
    "EN-UNREAL-KB-0001.html",
    "RU-UNREAL-KB-0001.html",
  ]) {
    const html = read("dist/" + (path || "index.html"));
    const url = "https://example.org/kb/" + path;
    assert(html.includes('rel="canonical" href="' + url + '"'));
    assert(html.includes('property="og:url" content="' + url + '"'));
    assert(!html.includes("noindex"));
    assert(sitemap.includes("<loc>" + url + "</loc>"));
  }
  assert(
    read("dist/robots.txt").includes(
      "Sitemap: https://example.org/kb/sitemap.xml",
    ),
  );
  for (const text of [
    "MIT License",
    "Attribution 4.0 International",
    "ISC License",
    "Cole Bemis",
    "IBM Corp.",
    "Inter Project Authors",
  ])
    assert(read("dist/licenses.txt").includes(text));
  build({ VERCEL_ENV: "preview" });
  assert(!read("dist/sitemap.xml").includes("<loc>"));
  assert(read("dist/robots.txt").includes("Disallow: /"));
  assert(read("dist/index.html").includes("noindex"));
  build(
    { VERCEL_ENV: "production", SITE_URL: "" },
    /requires a canonical origin/,
  );
  build({
    VERCEL_ENV: "production",
    SITE_URL: "",
    VERCEL_PROJECT_PRODUCTION_URL: "example.org",
  });
  assert(
    read("dist/index.html").includes(
      'rel="canonical" href="https://example.org/"',
    ),
  );
  build({ SITE_URL: "http://example.org/" }, /SITE_URL must/);
  const article = "EN/KB-0001-PSReadLine-Ctrl-V.md";
  const original = read(article);
  write(article, original + "\n<script>alert(1)</script>\n");
  build({}, /Raw HTML/);
  write(article, original + "\n[unsafe](javascript:alert)\n");
  build({}, /HTTPS source/);
  for (const invalid of [
    original.replace("## Solution", "## Notes"),
    original.replace("1. Go", "- Go"),
    original.replace("## Problem", "## Problem\n\nOne. Two. Three. Four."),
    original + "\n## Research\n",
    original + "\n   PENDING\n",
  ]) {
    write(article, invalid);
    build({}, /editorial template/);
  }
  write(article, original);
  write("dist/extra.txt", "unexpected");
  build({}, /Unexpected files/);
  console.log(
    "Release metadata, notices, input validation and build guards OK",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
