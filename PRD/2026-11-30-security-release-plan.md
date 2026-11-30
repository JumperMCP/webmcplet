# WebMCPlet security release plan

**Decision, 30 November 2026.** Hold the v0.4.0 announcement and release until the gates below pass on the commit being shipped. The release owner should triage v0.3.0 first so existing installations can receive a maintenance update if needed. The default installation should let a visitor browse an Awesome List and let an agent call three read-only tools. Installing a list entry, copying text, following a link, and using an optional assistant are separate decisions.

## Review baseline

| Evidence | Result on 30 November |
| --- | --- |
| Published distribution | GitHub lists v0.3.0 at `38e6ceb`. A clean rebuild produced the same SHA-256 as the published archive. The Composio showcase pins that release. |
| Candidate | Reviewed `main` at `d465af9`. Its runtime reports 0.4.0. The README names v0.4.0 in both installation paths. Only v0.3.0 was published at review time, and that tag predates the composite Action. |
| Repeatable checks | On Node 24.22.3, 35/35 Node tests passed on the tag and 37/37 on the candidate. Both package smoke builds passed. The candidate's example also passed pinned import, static-site generation, schema validation, and core tool lookup. |
| Browser adoption check | The candidate's check stops before Chromium starts. It looks for “Try it on your list” while the README says “Try it (preview)”. Repair the documentation check and exercise the whole install in a real browser before sign-off. |

[Published release](https://github.com/JumperMCP/webmcplet/releases/tag/v0.3.0) · [Reviewed source](https://github.com/JumperMCP/webmcplet/tree/d465af934a4ef613297e8cf3bb786162ae813f97) · [Adoption check](https://github.com/JumperMCP/webmcplet/blob/d465af934a4ef613297e8cf3bb786162ae813f97/scripts/check_webmcplet_adoption.cjs)

## Who controls what

| Boundary | What the next component may trust |
| --- | --- |
| Contributor → importer | README text, aliases, URLs, filenames and custom list JSON are community data. The maintainer chooses the input, source revision and published fields. Verified checkout establishes that a target exists in the specified Git tree. A sibling `SKILL.md` contributes a pinned link. Its body stays upstream. |
| Repository → CI and release | Reviewed workflow code defines privileges, files to publish and destinations. A contributor can influence checkout contents. The publishing job receives only the artifact approved for that release. |
| Published files → adopter's origin | Vendored JavaScript runs with the host page's privileges. The shadow root isolates presentation. The browser must validate data from importers and custom adapters, including a same-origin JSON document. |
| Page → agent and visitor | The three built-in tools return records. A record can describe a third-party project or quote its instructions. The host owns extension code. A visitor's external agent owns its permissions and confirmation policy. The optional on-device assistant is a separate consumer. |

## Gates for the release candidate

### 1. Browser navigation and rendering

Use one URL policy for the importer, direct JSON validation, generated HTML, panel and assistant. Keep URL identity normalization separate from permission to navigate. Preserve these legitimate destinations:

| Destination | Decision |
| --- | --- |
| Project URL, source URL, optional link field | Accept explicit absolute HTTP or HTTPS URLs with a host and no embedded credentials. Apply the same policy to URLs returned to agents. |
| README-relative target | Resolve only in a declared HTTP(S) base or verified Git tree. Preserve legitimate parent-relative paths inside the allowed scope. |
| Item detail link | Allow an absolute web destination or a local path, query or fragment on the adopter's page. Preserve project-subpath hosting and catalog deep links. |
| Custom assistant view | Allow an explicitly registered page tool to propose a same-origin web view. Validate the final destination before creating the link, dispatching a view event or navigating. |

Reject ambiguous input such as network-path references, backslashes and control characters before resolution. Check the parsed protocol and origin after resolution. Validate required links at ingestion. Omit an invalid optional link while keeping the item's text usable. Use text nodes for dynamic DOM content and context-appropriate escaping for generated HTML. Preserve same-tab navigation. Any future new-tab link gets `noopener noreferrer`.

**Acceptance.** Run a shared table of URL decisions through Markdown, direct JSON, static output and the browser. Use inert markup-shaped labels and inspect the resulting tree for unexpected elements, event attributes, URLs and network requests. Verify project-subpath, fragment, Unicode and query-string examples in the rendered page. Check assistant rows and custom views as well as ordinary search results.

### 2. Agent tools, instructions and copyable text

Keep trusted tool descriptions and system instructions in application code. Pass imported prose, list titles and field metadata as bounded, attributed data. Retain both WebMCP hints on the core tools. Keep the built-in assistant opt-in and default its tool set to core search and retrieval. Require a maintainer-owned allowlist for read-only page extensions and validate their arguments and result shape. Check capabilities at dispatch. A list document cannot grant itself a tool or clipboard permission.

Keep recommendations tied to records retrieved in the conversation. Render links and actions from validated records. Treat the existing item-name check as a grounding aid. A returned item's description and the assistant's prose can still contain incorrect advice. A visitor should be able to use ordinary search when model output cannot be grounded.

Make `display: "copy"` a host opt-in for named, reviewed fields. Show the complete copy value and its source before the click. Multiline, oversized or hidden-control values remain plain text with the copy button suppressed. Flag shell chaining for review. Copy only the exact visible value on a visitor click. Keep model-generated text and list search outside the clipboard path.

**Acceptance.** Use a stub model, a harmless instruction embedded in catalog text, and a page-tool spy. Verify which tools can execute, which IDs and actions can appear, and that the clipboard stays untouched until a visitor clicks. Cover unknown IDs, unsupported tool names, follow-ups, cancellation and starting a new conversation. Gate diagnostic traces behind a developer opt-in and clear questions, results and traces on reset.

### 3. Unicode, schema and resource limits

Make suspicious Unicode visible to the reviewer using the field, source line when available, and escaped code point. Apply stricter rules to identifiers, URLs and copyable values. Preserve legitimate text shaping, right-to-left names, accented text and emoji sequences. Quarantine ambiguous actionable values. Changing characters in a command or URL can change its meaning.

Enforce size limits on README and JSON bytes before parsing, on structural counts and nesting, and on **serialized bytes** from all three tools. Include filter metadata, arrays, custom tool results and assistant history in the budget. Suggested starting limits for measurement are 8 MiB per source document, 2 KiB per summary description, 8 KiB per detail text field and 32 KiB per tool response. Calibrate them against Awesome Open*, the Composio showcase and its expanded directory before freezing defaults. Give prose an explicit truncation indicator and offer pagination or detail retrieval. Keep URLs, commands, IDs and Unicode characters whole.

**Acceptance.** Use `node:test` for multilingual, boundary-size, repeated-heading, deeply nested and oversized fixtures. Check a documented time and memory ceiling in an isolated process under a CI timeout. Include large valid lists and check search, section counts and pagination for regressions. Validate dictionary keys by own membership. Reserved-looking display names remain usable, keyed data round-trips, inherited fields stay inaccessible and object prototypes remain unchanged.

### 4. CI checkout and publishing

Preserve the Action's environment-variable handoff and quoted shell arguments. Keep Git calls in argument arrays and require a full commit SHA in verified mode. Resolve relative links with tracked tree entries and regular-file modes. Keep maintainer-selected local CLI paths distinct from Action paths, which must stay inside the intended checkout and staging directory.

Build into a fresh directory, constrain output and report writes including existing path components, and publish only an explicit file manifest. Give the public import report line numbers and reason codes. Keep raw, potentially sensitive targets in a maintainer-only diagnostic. Use read-only tokens and non-persistent checkout credentials for untrusted builds. Keep Pages, release writes and any signing permissions in separate jobs restricted to reviewed refs.

**Acceptance.** In a disposable checkout, verify that nested tracked links still work at the pinned revision, changing the working tree leaves the import unchanged, and an inert sentinel outside the permitted tree never gets read, modified or published. Cover linked files and directories, submodules, malformed revisions, pre-existing outputs and report destinations. Inspect the final upload manifest and job permissions for both the Action example and the showcase.

### 5. Local preview and optional network access

Keep the preview loopback-only and serve an explicit map of generated files. Accept only the exact loopback authorities for the bound port, limit methods to GET and HEAD, and reject malformed requests cleanly. Return `nosniff`, a restrictive Content Security Policy, and `no-store`. Permit self-hosted scripts and data, prohibit objects, framing and base-URL overrides, and make the preview page and panel styles work under that policy.

Keep the remote README choice at CLI startup, limited to the supported GitHub repo form. Restrict redirects or revalidate each destination, set byte and time limits, and keep authenticated star lookups on the intended GitHub API origin. Preserve local README preview without network access when optional enrichment is off.

**Acceptance.** Use loopback requests and mocked upstream responses to check the actual port, allowed and unrelated hosts, routes, methods, security headers, redirects, timeout, byte overflow and credential handling. In Chromium, open the styled panel, search, and inspect CSP violations and outgoing requests. Preserve the existing same-origin, credential-omitting, redirect-refusing browser fetch.

### 6. Release integrity and adopter guidance

Use a full commit SHA for the composite Action in the primary install example and for checkout, artifact and deployment actions in project workflows. Label pins with their release versions. Protect the release branch and tags, enable immutable releases before publication, and stage all assets on a draft release. Verify the tag, exact commit and asset attestation before promoting installation instructions.

Publish the same archive the read-only job tested. Document independent verification of the downloaded archive before extraction or execution. `SHA256SUMS` covers the archive. `build.cjs version` hashes the runtime script after the downloaded code is already running. Retain the deterministic packager and runtime hash for maintainers reproducing a build.

Add `SECURITY.md` with supported versions, a verified private reporting route, triage owner and how adopters receive updates. Explain what an upstream link verifies, who reviews copyable content and what an external agent may do with tool output. Include how to update a vendored script or pinned Action and roll back to a known-good artifact.

**Acceptance.** In a fresh adopter repository, follow both published install paths under a project subpath. Verify the archive independently, run the pinned Action with read-only contents access, test the optional assistant separately, and record the release commit, asset digest and passing CI run. Update the pinned showcase and any affected vendored deployments after a maintenance release.

## Sign-off and disclosure

The runtime maintainer owns gates 1–3, the build maintainer owns gates 4–5, and the release owner owns gate 6 and the decision for v0.3.x. One person may hold multiple roles. Keep module tests on Node's built-in runner and browser assertions in the existing Playwright development suite. The adopter runtime and CLI retain zero package dependencies.

Record a pass, an owner and an evidence link for each gate on the release candidate. An unresolved gate holds the release. An optional feature can ship disabled once the default path passes and documentation matches. Handle version-specific vulnerability findings in private until fixes and upgrade guidance are available.

[WebMCP tool annotations and security considerations](https://webmachinelearning.github.io/webmcp/#security-considerations) · [OWASP prompt injection guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) · [URL Standard](https://url.spec.whatwg.org/) · [Unicode security](https://www.unicode.org/reports/tr39/) · [Unicode emoji sequences](https://unicode.org/reports/tr51/) · [GitHub Actions security](https://docs.github.com/en/actions/reference/security/secure-use) · [Immutable releases](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases) · [Verify a release asset](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/verify-release-integrity)
