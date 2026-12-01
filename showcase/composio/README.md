# Composio’s Awesome Claude Skills

[Open the live showcase](https://jumpermcp.github.io/webmcplet/composio/).

Choose **Run example** to find Webapp Testing and open its instructions. Expand the result to see the arguments and selected response fields from `list_find` and `list_get`. The example uses the released tool handlers directly. Its browser status reports native tool registration separately. The **Search** button and the blue square in the lower-right corner open the same search panel.

An independent installation of WebMCPlet 0.4.1 on the [Composio list](https://github.com/ComposioHQ/awesome-claude-skills/tree/be2a406907dbc61b73e6827ded415c96139d13a2). The build reads the Skills section of the README at the pinned revision. It checks relative links against the Git tree, links to a local SKILL.md where available, and records unresolved targets with source line numbers in coverage.json.

From the WebMCPlet repository root, use an upstream Git checkout containing the pinned revision and an extracted v0.4.1 release:

```sh
node showcase/composio/build.cjs /path/to/awesome-claude-skills /path/to/release public/composio https://jumpermcp.github.io/webmcplet/composio/
python3 -m http.server --directory public --bind 127.0.0.1 8000
```

Open http://127.0.0.1:8000/composio/. The default build contains 86 README entries. Add `--directory` to include 832 directory skills. The expanded list’s `origin` filter distinguishes README and directory entries in `list_find`.

The browser check exercises the three native tools, searches the panel, and records both paths if a recording directory is supplied. The clip shows calls made by the test client in Chromium. Run `npm ci` and `npx playwright install chromium` before the check.

```sh
node showcase/composio/check.cjs http://127.0.0.1:8000/composio/ public/composio
```

The Composio showcase workflow builds a downloadable preview on pull requests. To publish, select GitHub Actions as the Pages source and run **Composio showcase** on `main`. The workflow downloads and verifies the public v0.4.1 release. The panel credits the upstream list, and search and detail responses identify the source repository and revision. The full coverage report and browser clip ship beside the page.
