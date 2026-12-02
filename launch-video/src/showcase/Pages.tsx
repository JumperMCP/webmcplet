import React from "react";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";

// The two pages of the showcase video, drawn in the launch video's style. Both
// render the same article (README heading, banner, a section of entries), which
// is the point: the companion page is the README, served. Pages are laid out
// for a 1500 px wide window and scaled down for smaller ones.

export const PAGE_W = 1500;
export const ROW = 66;

export const rows = sc.rows.items;
export const github = `github.com/${sc.showcase.repo}`;
export const ownPage = sc.showcase.ownPageUrl.replace("https://", "").replace(/\/$/, "");
export const showcase = sc.showcase.showcaseUrl.replace("https://", "");

/** A pink marker stroke behind part of a page, faded in by `p`. */
export const Mark: React.FC<{ p: number; inset?: number }> = ({ p, inset = -8 }) =>
  p > 0.001 ? <div style={{ position: "absolute", inset, background: colors.accent, opacity: 0.25 * p, transform: "skewX(-6deg)", pointerEvents: "none" }} /> : null;

/** Which parts of the article to mark (0..1 each), for "same banner, same sections, same links". */
export type Marks = { banner?: number; sections?: number; links?: number };

// The README banner, as a stand-in: a dark block with the list's name. (The
// real banner is Composio's artwork and is not reproduced.)
const Banner: React.FC<{ mark?: number }> = ({ mark = 0 }) => (
  <div style={{ position: "relative", width: 760, height: 250, margin: "26px auto 0" }}>
    <Mark p={mark} inset={-14} />
    <div style={{ position: "absolute", inset: 0, background: "#1d1410", display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 70 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 30, color: "#d8d2cc", letterSpacing: 2 }}>awesome</div>
      <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 76, color: "#f4efe9", marginTop: 4 }}>Claude Skills</div>
    </div>
  </div>
);

export const Article: React.FC<{ marks?: Marks; linkLine?: number; hot?: string }> = ({ marks = {}, linkLine = 0, hot }) => (
  <div style={{ padding: "34px 80px", fontFamily: fonts.mono, color: colors.ink }}>
    <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 60, textAlign: "center" }}>{sc.showcase.title}</div>
    {/* The one line the maintainer adds to the README: a link to the page. */}
    {linkLine > 0.001 && (
      <div style={{ height: 70 * Math.min(1, linkLine * 1.4), overflow: "hidden", display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <div style={{ position: "relative", fontSize: 28, fontWeight: 600, opacity: linkLine }}>
          <Mark p={linkLine} />
          <span style={{ textDecoration: "underline", textUnderlineOffset: 6 }}>Search this list →</span>
        </div>
      </div>
    )}
    <Banner mark={marks.banner} />
    <div style={{ position: "relative", fontFamily: fonts.title, fontWeight: 700, fontSize: 40, marginTop: 40, borderBottom: `2px solid ${colors.rule}`, paddingBottom: 6 }}>
      <Mark p={marks.sections ?? 0} />Skills
    </div>
    <div style={{ position: "relative", fontFamily: fonts.title, fontWeight: 700, fontSize: 31, marginTop: 20, display: "inline-block" }}>
      <Mark p={marks.sections ?? 0} />{sc.rows.title}
    </div>
    <div style={{ marginTop: 8 }}>
      {rows.map((item) => (
        <div key={item.id} style={{ height: ROW, display: "flex", alignItems: "center", fontSize: 23, whiteSpace: "nowrap", position: "relative" }}>
          {hot === item.name && <Mark p={1} />}
          <span style={{ color: colors.inkSoft, marginRight: 14 }}>-</span>
          <span style={{ position: "relative", fontWeight: 600, textDecoration: "underline", textDecorationColor: colors.rule, textUnderlineOffset: 5 }}>
            <Mark p={marks.links ?? 0} inset={-4} />{item.name}
          </span>
          <span style={{ color: colors.inkSoft, margin: "0 12px" }}>-</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.description}</span>
        </div>
      ))}
    </div>
  </div>
);

/** Scales a page laid out at PAGE_W to the window width `w`, and scrolls it. */
export const Fit: React.FC<{ w: number; scroll?: number; children: React.ReactNode }> = ({ w, scroll = 0, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, transform: `scale(${w / PAGE_W}) translateY(${-scroll}px)`, transformOrigin: "0 0" }}>{children}</div>
);

/** The README as GitHub shows it: the repository bar, a README tab, the article. */
export const ReadmePage: React.FC<{ marks?: Marks; linkLine?: number }> = (p) => (
  <div style={{ background: colors.page }}>
    <div style={{ padding: "22px 40px", fontFamily: fonts.mono, fontSize: 26, color: colors.inkSoft, borderBottom: `2px solid ${colors.paperShade}` }}>
      ComposioHQ / <b style={{ color: colors.ink }}>awesome-claude-skills</b>
    </div>
    <div style={{ margin: "22px 40px 0", border: `2px solid ${colors.rule}` }}>
      <div style={{ padding: "12px 20px", fontFamily: fonts.mono, fontSize: 22, fontWeight: 600, borderBottom: `2px solid ${colors.rule}` }}>README.md</div>
      <Article {...p} />
    </div>
  </div>
);

/** The rectangular Search button on the page's toolbar: the same blue as the corner button. */
export const SearchButton: React.FC<{ pressed?: number; glow?: number }> = ({ pressed = 0, glow = 0 }) => (
  <div style={{ display: "inline-block", background: "rgb(0, 123, 255)", color: "#fff", fontFamily: fonts.title, fontWeight: 700, fontSize: 28, padding: "8px 24px",
    transform: `scale(${1 - pressed * 0.08})`, boxShadow: `${4 + glow * 4}px ${4 + glow * 4}px 0 ${glow > 0 ? colors.accent : colors.ink}` }}>Search</div>
);

/**
 * The companion page: the same article, served, with a toolbar (contents,
 * search, "let your agent search") that only a served page can have.
 */
export const CompanionPage: React.FC<{ marks?: Marks; pressed?: number; glow?: number; toolbar?: number }> = ({ marks, pressed, glow, toolbar = 1 }) => (
  <div style={{ background: colors.page }}>
    <div style={{ height: 84 * toolbar, overflow: "hidden", borderBottom: `2px solid ${colors.paperShade}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 34, padding: "16px 60px", fontFamily: fonts.title, fontSize: 28, fontWeight: 600, color: "rgb(0, 90, 200)" }}>
        <span style={{ textDecoration: "underline", textUnderlineOffset: 6 }}>Contents</span>
        <SearchButton pressed={pressed} glow={glow} />
        <span style={{ flex: 1 }} />
        <span style={{ textDecoration: "underline", textUnderlineOffset: 6 }}>Let your agent search</span>
      </div>
    </div>
    <Article marks={marks} />
  </div>
);

/** A small stamp in the corner of an illustrative page: the page is not live on that address. */
export const Illustration: React.FC<{ x: number; y: number; p?: number }> = ({ x, y, p = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: p, fontFamily: fonts.mono, fontSize: 18, background: colors.ink, color: colors.paper, padding: "6px 12px", boxShadow: `4px 4px 0 ${colors.accent}`, whiteSpace: "nowrap" }}>
    Illustration · not on this site yet
  </div>
);
