# Claude for Everything

[Showcase](https://jumpermcp.github.io/webmcplet/cfe/) · [Default Action output](https://jumpermcp.github.io/webmcplet/cfe/default/) · [Original site](https://cfe.zyrodev.in/)

Try **Search** for `concat` or use **Run example** in the footer to inspect the calls to `list_find` and `list_get`.

For an existing site, use the [installation instructions](../../README.md#add-it-to-your-site) with the site's own URL. Generate the index from the same README revision as the site and exclude `Start here,Recently added` to favor the detailed table descriptions. The showcase checks that the filtered and default indexes cover the same projects.

To refresh the snapshot, update the upstream revision in the Pages workflow and build.cjs together, then review the expected project count. From the repository root, use a fresh upstream checkout at that revision and the v0.4.3 source checkout.

```sh
npm ci --prefix showcase/composio --ignore-scripts
node showcase/cfe/build.cjs /path/to/claude-for-everything /path/to/webmcplet-v0.4.3 public/cfe
python3 -m http.server 8000 --directory public
```

With Playwright and Chromium installed, run `node showcase/cfe/check.cjs` in another terminal. The WebMCPlet showcases workflow publishes both examples together on main when this folder changes or on manual dispatch.
