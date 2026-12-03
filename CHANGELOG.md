# Changelog

Each release names the SHA-256 of `webmcplet.js`. Compare it with
`shasum -a 256 webmcplet.js` after copying, or run `node build.cjs version`.

## 0.4.3

`webmcplet.js` SHA-256 `ede79f0d6adc3b8a7f3f7feab36955f20e86ec5e8e7b03241d417bb080c3e507`

The v0.4.2 tag was published without its release files and cannot be reused, so these changes ship as 0.4.3.

- When the assistant's search of several words finds nothing, the assistant searches again with fewer words and gives the model one search that finds items, preferring a word that starts an item's name, then the narrowest. Retries leave out common words such as "for", words that alone (or in singular or plural) match more than a page of items, and items where a word matches only inside another word. The model reads "Found N items containing only … They may not fit" and judges each description.
- When nothing matches even with fewer words, the model is asked once to search again with a synonym or a broader term before answering.
- The assistant asks the model for keywords instead of running an empty search, which had listed the first page of the list as matches.
- With the assistant on, the panel's footer notes that AI responses depend on what the list's data includes and how well it describes each item.

## 0.4.1

`webmcplet.js` SHA-256 `a3d8706fa5ed3d5e1f42766cbc60b679d07edab773d64d6793d71b9c1d9c777f`

- The panel credits the list source. Search and detail responses include the list title, page URL and available upstream URL and revision. Existing schema-1 documents work as before.
- Every search page with more matches supplies its next offset, including pages shortened to fit the reply limit.
- Optional GitHub star lookups preserve successful counts and produce a usable list when another lookup fails. The build reports unavailable and rate-limited lookups.
- Correct the README’s Action pin to the published v0.4.0 commit.

## 0.4.0

`webmcplet.js` SHA-256 `64a518d6fa723fde3115f3dbd9e1ef7532d1877c0ab813009af411eb4cfd5cde`

- Includes the v0.3.1 runtime safeguards and isolates the output published by the composite Action.
- Filter by declared fields in the panel and open or copy recorded item details.
- Scope Markdown imports to heading subtrees, resolve relative URLs and verify GitHub targets and SKILL.md links in a pinned checkout.
- Emit a per-link import report and optionally read emphasis-formatted subgroup labels.

## 0.3.1

`webmcplet.js` SHA-256 `6c98c832a759881177403ac3b1b705412c6f49c55f68851286fb47022a3ae6f9`

- Validate destinations, constrain assistant extensions and harden local preview and resource handling.

## 0.3.0

`webmcplet.js` SHA-256 `e2283e3bc51ad7b4278ebad85341948f99e6e8eaccf2539f7add810957688dd5`

- Follow-up questions: the assistant keeps the conversation's refs and items and sends a
  recap of the last 3 turns with each request. "New conversation" starts over.
- A search of several words that matches nothing reports each word's matches alone.
- Answer text removes Markdown before replacing refs, keeping a bold ref/name pair plain.

## 0.2.3

`webmcplet.js` SHA-256 `2fdc56b7ca03f17af79fb1b106397421402d7947f8f0f23fd1d8c70294c1b8b0`

- The assistant keeps to the number of items a request names ("two video editors",
  "compare two"):
  the response schema caps the answer's items and any tool's `ids` at that number.
- Refs such as `R1` are replaced in either case, and a name the model repeated next to
  its ref ("OpenReel Video: OpenReel Video") appears once.
- Answers show as plain text with their line breaks: Markdown emphasis and link marks
  are removed and list markers become bullets.
- The instructions ask the model to compare recorded values when asked to compare, and
  to call a next step's tool instead of describing it in an answer.

## 0.2.2

`webmcplet.js` SHA-256 `606dfa9038f68d266be71164702a00d114957c703c93c2d732643ab38a1e7086`

- The model download bar takes the panel's accent colour (`--webmcplet-accent`) instead of
  the browser's default.
- Optional `github.js` and `--github-stars on` for `build.cjs markdown` and `try`: a
  `github_stars` field from the GitHub REST API, with `observed_at`; `GITHUB_TOKEN` raises
  the rate limit.

## 0.2.1

`webmcplet.js` SHA-256 `9bedf98b77df038cfd37b45ed0b40e34d7e780438916fd602040b2b92f205e9d`

- Assistant answers read "List result:" and "AI response:", with refs such as `r1` replaced
  by item names. The form's button reads "Send"; the model notes above it are gone.
- A page tool's result can carry `view: {label, href}`; the answer links to it, and the
  link closes the panel and dispatches `webmcplet:view`.

## 0.2.0

`webmcplet.js` SHA-256 `00d5a8baf6317649a6cefc4970fcaf644e740cedeae7b7c4c44550d230b599b6`

- The corner button reads "Search" over a smaller "WebMCPlet" (`data-webmcplet-caption`).
  Pages restyle it through `::part(trigger)`, `::part(label)` and `::part(caption)`.
- The dialog's footer says what WebMCPlet is, offers "Hide the Search button" as a link,
  and names `data-webmcplet-panel="off"` for list admins.

## 0.1.0

`webmcplet.js` SHA-256 `2f0533e87f8c75587a19d648c945e1b0d3272fe29a0f5b65f34db212d8459c46`

- Read-only tools `list_sections`, `list_find` and `list_get`, with structured errors.
- List document schema 1, the README importer and `build.cjs check`.
- The search panel, and the opt-in assistant on Chrome's on-device model.
- `build.cjs try`, a local preview of a list from its README.
