# UNREAL LAB · Knowledge Base

[Manual testing and free hosting](HOSTING.md)

[Русский](README_RU.md) · [Changelog](CHANGELOG.md) · [Licenses](LICENSE)

Free technical solutions, research and tools. Each article distinguishes observed results from pending checks.

Search runs in the browser without registration or external services. Press /, search for PSReadLine and open the article. Switch EN/RU to read the same article in the other language. To check a copied command, paste it into a text editor.

**Built out of curiosity. Shared with kindness.**

## Catalog

[UNREAL-KB-0001 · Restore Ctrl+V in Windows PowerShell with a Russian keyboard layout](EN/KB-0001-PSReadLine-Ctrl-V.md) · Verified in one laptop session. Persistence pending.

## Local review

Use Node.js 22+ with npm and Python 3. Run from the repository root.

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:3000/ locally. Run `npm test` separately. It rebuilds and tests with Chromium. If /usr/bin/chromium is absent, run `npx playwright install chromium` first. Set SHOTS to an existing directory to save screenshots.

## Add an article

1. Allocate a unique UNREAL-KB-NNNN. Copy [EN](TEMPLATES/EN.md) and [RU](TEMPLATES/RU.md) into their language directories under the same filename. Follow the first article for date and translation links.
2. Use a plain text H1 title, a short plain text paragraph under the first H2, and fenced code with a language. Keep commands, evidence, limitations and section order aligned. Include rollback and primary sources.
3. Add one entry to [catalog.js](catalog.js) with filename, ID, category, tags, Lucide icon, localized status and ISO dates. Keep published null until release. Add translations for new categories and languages in the same file.
4. Review trusted Markdown and metadata as code. Use HTTPS source links. Raw HTML and embedded images fail the build. Run the tests, check both pages and links, update the changelog and open one PR against main.

## Integration

Use a fresh build of dist/ under a dashboard subdirectory. Relative links and local assets need no backend. Link to index.html or RU.html. Add future Feedback, Contacts, Support and Free Tools destinations in the shared navigation when available. Access stays free. Public deployment requires separate owner approval.

## Distribution and licensing

Run `npm run offline` for a standalone HTML file. Host only a clean dist/ build. Previews use noindex. See [RELEASE.md](RELEASE.md) for release and rollback steps.

© 2026 UNREAL LAB contributors. Code and snippets use [MIT](LICENSE). Original content uses [CC BY 4.0](LICENSES/CC-BY-4.0.txt). When republishing, credit the author, give the article title, link to the original and the license, and indicate changes. See [third-party notices](THIRD_PARTY.md).
