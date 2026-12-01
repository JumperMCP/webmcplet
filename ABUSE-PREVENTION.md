# How WebMCPlet handles abuse

Anyone can include WebMCPlet in their Awesome List. List entries can contain a wrong link or a misleading description – or instructions aimed at your AI agent. Fundamentally, the list entries are the responsibility of the list's maintainer. WebMCPlet only supplies search tools. This page discusses how the remaining risk is handled (WebMCPlet side).

## v0.4.0

- **AI agents read the list.** The three built-in tools browse sections and search and retrieve records. WebMCPlet defines their instructions and marks their **results as untrusted**. The (optional) on-device assistant treats results as quotations and builds links from records it retrieved. Outside agents enforce their own permissions.
- **Maintainers control additional tools.** The built-in assistant uses search and retrieval by default. The host must name each extra tool and the tool must declare itself read-only. WebMCPlet checks its arguments, limits its replies and restricts suggested views to the same website. Maintainers are responsible for the extension code they install.
- **List text stays text.** The panel and generated site display list content as text (descriptions). Links must use HTTP or HTTPS. WebMCPlet rejects embedded credentials and hidden control characters in URLs. The browser loads its list file same-origin, omits credentials and refuses redirects. An import report **flags suspicious text formatting** for review.
- **You decide what to copy.** A copy button requires a field enabled by the host (config), and a source named by the maintainer. You see the full value when clicking to copy. Multiline values, hidden controls and values over 1,024 bytes disable the button.
- **Large input limits.** Import sources are capped at 8 MiB. WebMCPlet checks item and section counts, nesting, identifiers and field types. Search returns up to 12 items per page. Sections and fields can be paged, long descriptions are shortened, and tool replies are capped at 32 KiB. The assistant also limits the number of steps per request.
- **Search and evidence can be inspected.** WebMCPlet's Markdown importer combines same-URL entries (preserving their section memberships). Search ranks name/alias matches above description matches. Agents can inspect declared sources and observation dates. Optional GitHub star counts visualize "zero stars" VS "star count missing".
- **The build publishes a known set of files.** The GitHub Action reads the README at a specific commit, checks local links against that checkout, rejects unsafe paths and symlinks, and stages generated files in a fresh directory. Its public import report quotes line numbers and reasons. The more detailed local report can contain raw link targets.
- **Previews and diagnostics stay local.** The preview serves specific files locally and limits what the browser can load. The optional assistant runs on the device. Its diagnostic trace is opt-in and clears when you start a new conversation.
- **Maintainers verify.** The release workflow tests the build and checks the archive hashes. Adopters can pin the Action to an official release commit, verify the archive or compare an installed script with its published SHA-256. [Releases](https://github.com/JumperMCP/webmcplet/releases) · [Runtime hashes](CHANGELOG.md)

## v0.4.1

- **Identify the list source.** The search panel links the list title to the maintainer’s source or published page and credits WebMCPlet for search. Agent search and item lookups carry the same list identity, including the source revision when supplied. Descriptions are attributed to the list maintainer.
- **Keep the list available when star lookups fail.** Optional lookups keep successful counts, including zero. The build reports unavailable repositories and how many it skipped after a rate limit.
- **Check that results remain reachable.** Tests follow search results, sections and field declarations to the final page. They cover large catalogs and pages shortened by the tool reply limit.

## Planned

- **Check external HTTPS links.** The default Action will check project sites as well as repository links. After one 404 or 410 the entry stays searchable. A second independent miss at its primary link removes it from results and records why. A successful recheck restores it. Secondary-link failures, timeouts and rate limits get separate outcomes. A sharp drop in entries will publish with a warning. Requests will be limited to public destinations, including after redirects, and arbitrary sites will receive no repository credentials.
- **Show the origin of claims and commands.** Item details will distinguish maintainer claims from independently observed facts at the field level. An installation shortcut will require a reviewed reference to the project’s own instructions. A changed command or project identity will trigger a new review.
- **Flag search manipulation and import errors.** Maintainers will get source locations for likely duplicates, repetitive descriptions, unresolved templates and ambiguous rows. They can review those in context. Legitimate projects from the same organization will remain searchable.
- **Show how much was checked.** Build reports, the panel and agent tools will distinguish current, stale, unavailable and unchecked observations. Future checks will reuse dated observations and respect provider retry times. Coverage figures will travel with the list and require no reporting service.
- **Identify modified installations.** Source details will distinguish the list revision from the runtime’s declared origin and version. A maintainer can identify a fork there. An official release gives visitors an independent point of comparison.

## Report a problem

For a wrong link, misleading description or suspicious command, identify the entry to the maintainer at the list's source repository. For a WebMCPlet defect that could affect other lists, use: [Report a security concern](SECURITY.md)
