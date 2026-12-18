# WebMCP deployment resilience under DNS filtering

Date: 2026-12-18

## Finding

A website can remain usable for human visitors while its agent-facing tools silently disappear. DNS filtering of an upstream consent-management dependency can potentially prevent a WebMCP integration from initializing, even when the tool provider's own domains are permitted.

## Field observations

An anonymized production deployment was tested using Chrome with WebMCP discovery enabled. A separate EU server successfully observed integration delivery. The local browser produced the following results:

| Condition | Cookie banner | WebMCP tools |
|---|---|---|
| Pi-hole enabled | Absent | Empty discovery array |
| Pi-hole disabled, consent accepted | Present | Available |
| Pi-hole disabled, all optional cookies denied | Present | Available |

No blocked requests matching the website or integration provider were identified in the Pi-hole logs. The active lists were StevenBlack hosts and HaGeZi Multi LIGHT. The successful deny-all test indicates that granting optional consent was unnecessary in the tested session.

## Suspected dependency chain

DNS filtering → consent-management script unavailable → tag or application initialization interrupted → WebMCP registration absent.

One candidate is `cdn.cookielaw.org`, a consent-management CDN. It was identified as an entry in StevenBlack hosts during the investigation. The precise dependency and root cause remain hypotheses until a controlled single-domain test succeeds. Other tag dependencies, DNS caching and initialization conditions may contribute. The observations establish a filtering-related availability problem; they do not establish which party controls the failing dependency or whether the condition was previously tested.

## Reproduction and isolation

1. Use a WebMCP-capable browser and confirm discovery against a known working site.
2. Record tools, consent UI and network requests in a fresh session with filtering enabled.
3. Repeat with filtering disabled, holding browser version, locale and application state constant.
4. Test before consent, after acceptance and after rejection in separate fresh sessions.
5. Query the suspected domain with `pihole -q cdn.cookielaw.org`. Temporarily allowlist only that domain, restore filtering, clear relevant site and DNS caches, and repeat. Restore the original policy afterward.
6. Compare the network initiator chain and tool names, and repeat to establish reproducibility. Avoid submitting real customer forms during diagnostics.

For a browser exposing the current document discovery interface:

```js
await document.modelContext.getTools()
```

Use the discovery interface supported by the installed browser version. Check relevant frames and application states as well as the top-level document.

## Implications for WebMCPlet

Tool availability should be independent of optional analytics, advertising and consent-management infrastructure wherever feasible. Keep registration on the functional application path. Enforce applicable privacy, consent and authorization requirements at the appropriate operation boundary. Never bypass a visitor's privacy choices or filtering policy.

A third-party integration can be correct in isolation while host-controlled tag ordering or dependencies prevent delivery. Deployment acceptance testing therefore needs to cover the entire dependency chain. An empty registry should be treated as an availability failure when tools are expected, even if ordinary navigation and forms work.

## Proposed deployment acceptance checklist

- [ ] Verify expected tool names and schemas on a clean browser with supported WebMCP APIs.
- [ ] Verify availability with StevenBlack hosts and HaGeZi Multi LIGHT independently and together.
- [ ] Repeat with common browser content blockers and DNS-level filtering.
- [ ] Verify behavior before consent and after both acceptance and rejection.
- [ ] Simulate unavailable optional analytics and consent-management resources; verify core tool availability where legally and technically appropriate.
- [ ] Verify relevant frames, route changes and delayed initialization.
- [ ] Confirm ordinary human functionality and agent-facing functionality separately.
- [ ] Record browser version, list revisions, network failures, expected tools and actual discovery results.
- [ ] Keep diagnostics local or explicitly opted in; avoid introducing mandatory telemetry to detect this failure.

## References

- [StevenBlack hosts](https://github.com/StevenBlack/hosts)
- [Historical discussion of consent CDN blocking](https://github.com/StevenBlack/hosts/issues/2257)
- [HaGeZi DNS blocklists](https://github.com/hagezi/dns-blocklists)
- [WebMCP specification](https://webmachinelearning.github.io/webmcp/)

Status: field observation documented; single-domain isolation and WebMCPlet regression testing pending.
