# Owner testing and hosting options

## Private review

Open the downloaded UNREAL-KB-v0.1.html with JavaScript enabled. Run `npm ci` and `npm run offline` to recreate it. It embeds both languages, assets and third-party licenses. GitHub links require network access.

Alternatively extract the ZIP and open index.html or RU.html. If local files or clipboard access are restricted, run `python3 -m http.server 3000 --bind 127.0.0.1` in the extracted folder (use py instead of python3 on Windows). Open http://127.0.0.1:3000/ on that computer. Stop with Ctrl+C. See [README](README.md) for source builds. Preview pages use noindex. Keep the server local because noindex provides no access control.

1. Press / and search for PSReadLine. Expect UNREAL-KB-0001. Select Research to see the empty state, then reset filters.
2. Open the article and switch language. Confirm the ID stays the same. Test contents links and return to the catalog.
3. Copy into a text editor. Check Cyrillic м and line breaks in longer snippets. UI testing requires no command execution.
4. Check phone layout, source links, the problem paragraph and numbered steps. Report browser, language, steps and expected behavior.

## Free options after approval

- [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) is a good first manual release without repository access. Under Workers & Pages choose Pages and upload only a clean dist directory. Moving to Git integration may require a new project.
- [Netlify Free](https://docs.netlify.com/start/get-started-guide/) supports manual deployment by dragging dist into the upload area. Check credit and bandwidth limits. Leave automatic PR deployments off.
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) can publish dist from main using Settings → Pages → GitHub Actions if the current plan and visibility support it. GitHub Free covers public repositories. For private repositories verify plan eligibility or use a manual host. Preserve visibility.

Recheck free plan terms before choosing. Uploading may make the site immediately public.

## Release preparation

See [release notes](RELEASE.md). Vercel Production uses VERCEL_PROJECT_PRODUCTION_URL if SITE_URL is unset. Preview builds always ignore both settings.

After owner authorization confirm the license scope and final address, populate publication dates in catalog.js and use a clean checkout. Run npm ci and npm test. Set SITE_URL to the final HTTPS directory including its trailing slash (format example `https://example.org/kb/`) and run npm run build. This replaces noindex with canonical links and absolute hreflang, including English as x-default. Inspect all four HTML files and the dist inventory. Never upload the repository root, Git history or offline bundle. Verify HTTPS, language switching and deep links after authorized launch. Keep the prior build for rollback.
