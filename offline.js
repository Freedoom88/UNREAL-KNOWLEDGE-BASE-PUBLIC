// Bundle the reviewed static pages for local file:// testing without a server.
import { readFileSync, writeFileSync } from "node:fs";
import { languages, articles } from "./catalog.js";
const read = (f) => readFileSync("dist/" + f, "utf8");
const data = (f, type) =>
  "data:" + type + ";base64," + readFileSync("dist/" + f).toString("base64");
const css = read("style.css").replace(
  /url\(([^)]+\.woff2)\)/g,
  (_, f) => "url(" + data(f, "font/woff2") + ")",
);
const image = data("layers.svg", "image/svg+xml");
const pages = Object.keys(languages).flatMap((lang, i) => [
  i ? lang + ".html" : "index.html",
  ...articles.map((a) => lang + "-" + a.id + ".html"),
]);
const templates = pages.map((file) => {
  const html = read(file);
  const body = html
    .split("<body>")[1]
    .split("</body>")[0]
    .replaceAll('href="licenses.txt"', 'href="?page=licenses"')
    .replaceAll('src="layers.svg"', 'src="' + image + '"')
    .replace(/href="([\w-]+\.html)"/g, 'href="?page=$1"');
  return `<template id="${file}" lang="${html.match(/<html lang="([^"]+)"/)[1]}"><title>${html.match(/<title>(.*?)<\/title>/)[1]}</title>${body}</template>`;
});
const licenses = read("licenses.txt")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");
templates.push(
  `<template id="licenses" lang="en"><title>Licenses · UNREAL LAB</title><main><a class="back" href="?page=index.html">← UNREAL LAB</a><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${licenses}</pre></main></template>`,
);
writeFileSync(
  "UNREAL-KB-v0.1.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>UNREAL LAB</title><style>${css}</style></head>
<body><noscript>Enable JavaScript / Включите JavaScript</noscript>
${templates.join("\n")}

<script>
const requested=new URLSearchParams(location.search).get("page")
const template=Array.from(document.querySelectorAll("template")).find(t=>t.id===requested)||document.querySelector("template")
document.documentElement.lang=template.lang
const heading=template.content.querySelector("title")
document.title=heading.textContent
heading.remove()
document.body.append(template.content)
${read("client.js")}
</script></body></html>`,
);
