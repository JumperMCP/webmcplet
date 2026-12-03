# Composio’s Awesome Claude Skills

[Browse the README with WebMCPlet](https://jumpermcp.github.io/webmcplet/composio/) · [See the default Action output](https://jumpermcp.github.io/webmcplet/composio/default/)

The two pages show what a maintainer can publish from the [same Composio README](https://github.com/ComposioHQ/awesome-claude-skills/blob/be2a406907dbc61b73e6827ded415c96139d13a2/README.md). JumperMCP hosts both editions independently on GitHub Pages.

| Edition | What the build publishes |
| --- | --- |
| README with search | The complete README as static HTML, including the banner, contents, entries, setup instructions, code samples and license. The v0.4.2 Action indexes the Skills section, yielding 86 distinct entries in 11 sections. WebMCPlet adds search and three read-only browser tools. |
| Default Action output | The v0.4.2 composite Action’s unmodified site, using its default import scope. It includes 99 entries in 16 sections, including resources outside Skills. |

Follow **Contents → Development & Code Tools → Webapp Testing** in the README, enter **Webapp Testing** in **Search**, or ask a WebMCP-enabled browser agent to find the instructions. All three routes open the same pinned `webapp-testing/SKILL.md`. The corner button and the rectangular button open the same panel. In the footer, **Let your agent search → Run example** calls the released handlers and shows their responses even in a browser without native WebMCP.

The article retains all 78 automation entries whose relative destinations are missing at this revision. Each has a visible **Link unavailable** label. The searchable index includes entries the importer could resolve, with a direct instructions link where the checkout contains a `SKILL.md`. [Coverage](https://jumpermcp.github.io/webmcplet/composio/coverage.json) gives the missing target and its README line number. External links are preserved.

## Build locally

From the WebMCPlet repository root, supply a Composio Git checkout containing the pinned revision and either an extracted v0.4.2 release or the v0.4.2 source checkout.

```sh
npm ci --prefix showcase/composio --ignore-scripts
node showcase/composio/build.cjs /path/to/awesome-claude-skills /path/to/release public/composio https://jumpermcp.github.io/webmcplet/composio/
python3 -m http.server --directory public --bind 127.0.0.1 8000
```

Open http://127.0.0.1:8000/composio/. Both editions use the pinned Action entry point and released CLI. The showcase renders Markdown and sanitizes embedded HTML at build time. The page uses ordinary HTML links for browsing with JavaScript disabled.

For a local directory-inclusive build, append `--directory` to the build command. It adds 832 directory skills to the search index. The `origin` filter distinguishes README and directory entries. The public build indexes the README only.

## Check and publish

```sh
npm ci
npx playwright install chromium
node showcase/composio/check.cjs http://127.0.0.1:8000/composio/ public/composio
```

The check browses the static README with JavaScript disabled, runs the three native tools, searches the panel, and verifies the default edition. Its optional second argument records the browser run.

Pull requests build a downloadable preview. To publish both routes, select GitHub Actions as the Pages source and run **Composio showcase** on `main`. The workflow verifies the public v0.4.2 archive checksum before building.
