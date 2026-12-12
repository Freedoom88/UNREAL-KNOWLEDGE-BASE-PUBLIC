import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
const server = spawn(
  "python3",
  [
    "-u",
    "-m",
    "http.server",
    "0",
    "--bind",
    "127.0.0.1",
    "--directory",
    "dist",
  ],
  { stdio: ["ignore", "pipe", "ignore"] },
);
let browser;
try {
  const port = (await once(server.stdout, "data"))[0]
    .toString()
    .match(/port (\d+)/)[1];
  const url = "http://127.0.0.1:" + port + "/";
  browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  const p = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  p.on("requestfailed", (request) => {
    if (request.failure()?.errorText !== "net::ERR_ABORTED")
      errors.push(request.url());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  async function capture(name) {
    await p.evaluate(() => document.fonts.ready);
    const lang = name.slice(0, 2).toLowerCase();
    assert.equal(await p.locator("html").getAttribute("lang"), lang);
    if (
      process.env.VERCEL_ENV === "preview" ||
      (!process.env.SITE_URL && process.env.VERCEL_ENV !== "production")
    ) {
      assert.equal(
        await p.locator("meta[name=robots]").getAttribute("content"),
        "noindex",
      );
      assert.equal(await p.locator("link[rel=canonical]").count(), 0);
    }
    const heading = (await p.locator("h1").innerText()).replace(/\.$/, "");
    assert((await p.title()).includes(heading));
    assert(
      (await p.locator("meta[name=description]").getAttribute("content"))
        .length > 40,
    );
    for (const code of ["en", "ru", "x-default"]) {
      const href = await p
        .locator('link[hreflang="' + code + '"]')
        .getAttribute("href");
      const target = await p
        .locator(
          '.langs a[lang="' + (code === "x-default" ? "en" : code) + '"]',
        )
        .getAttribute("href");
      assert.equal(
        new URL(href, url).pathname.split("/").pop() || "index.html",
        target,
      );
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + "/" + name + ".png",
        fullPage: true,
      });
  }
  for (const width of [1440, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    for (const lang of ["EN", "RU"]) {
      await p.goto(url);
      await p.getByTitle(lang === "RU" ? "Русский" : "English").click();
      await capture(lang + width);
      await p.keyboard.press("/");
      for (const q of [
        "ctrl+v",
        "windows",
        lang === "RU" ? "скопированный" : "copied",
      ]) {
        await p.fill("input", q);
        assert(await p.isVisible(".card"));
      }
      await p.selectOption("select", "troubleshooting");
      assert(await p.isVisible(".card"));
      await p.selectOption("select", "research");
      assert(await p.isVisible("#empty"));
      await p.click("#empty button");
      await p.locator('.card[href*="UNREAL-KB-0001"]').click();
      await capture(lang + width + "-article");
      assert.equal(await p.locator(".reading ol > li").count(), 3);
      assert(await p.isVisible("ol section button"));
      assert.deepEqual(
        await p.locator("article h2").allTextContents(),
        lang === "RU" ? ["Проблема", "Решение"] : ["Problem", "Solution"],
      );
      assert.equal(
        await p
          .locator("article details,article table,article .dates,article .meta")
          .count(),
        0,
      );
      assert.doesNotMatch(await p.innerText("article"), /PASS|PENDING|Xiaomi/);
      for (const block of await p.locator("section").all()) {
        await block.locator("button").click();
        await block
          .locator("button")
          .getByText(lang === "RU" ? "Скопировано" : "Copied")
          .waitFor();
        assert.equal(
          await p.evaluate(() => navigator.clipboard.readText()),
          await block.locator("code").textContent(),
        );
      }
      assert.equal(await p.locator("section code").count(), 1);
      const command = await p.locator("section code").textContent();
      assert(command.includes("Add-Content -LiteralPath $PROFILE"));
      assert(command.includes("0x043C"));
      assert(!command.includes("Set-ExecutionPolicy"));
      await p.locator(".langs a:not([aria-current])").click();
      assert(p.url().includes("UNREAL-KB-0001"));
      await p.click(".back");
      assert(await p.isVisible(".card"));
      console.log(lang, width, "OK");
    }
  }
  assert.deepEqual(errors, []);
} finally {
  server.kill();
  await browser?.close();
}
