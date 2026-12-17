import React from "react";
import { Img, staticFile } from "remotion";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";

export const ROW = 74;
export const HEAD = 250;

const creative = data.list.sections.find((s) => s.id === "creative")!;

/** The rows the page shows, in list order: the Creative section's first entries. */
export const pageRows = creative.sample;

const Row: React.FC<{ item: (typeof pageRows)[number] }> = ({ item }) => (
  <div style={{ height: ROW, display: "flex", alignItems: "center", fontSize: 22, whiteSpace: "nowrap" }}>
    <span style={{ color: colors.inkSoft, marginRight: 14 }}>-</span>
    <span style={{ fontWeight: 600, textDecoration: "underline", textDecorationColor: colors.rule, textUnderlineOffset: 5 }}>{item.name}</span>
    <span style={{ color: colors.inkSoft, margin: "0 12px" }}>-</span>
    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.description}</span>
  </div>
);

/** Height in pixels of one further section rendered with `more`. */
export const SECTION_H = 90 + 8 * ROW;

// A plain README-style rendering of the list: what any Awesome List looks like.
// `more` appends the other sections, for a page long enough to scroll.
export const ListPage: React.FC<{ scroll?: number; highlight?: number; highlightAlpha?: number; marks?: number[]; more?: boolean }> = ({ scroll = 0, highlight = -1, highlightAlpha = 0, marks = [], more = false }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: -scroll, padding: "40px 70px", fontFamily: fonts.mono, color: colors.ink }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <Img src={staticFile("brand/awesome-topic.png")} style={{ width: 64, height: 64 }} />
      <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 52 }}>{data.list.title}</div>
    </div>
    <div style={{ fontSize: 22, color: colors.inkSoft, marginTop: 14 }}>
      {data.list.items} hand-picked projects in {data.list.sections.length} sections.
    </div>
    <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 34, marginTop: 44, borderBottom: `2px solid ${colors.rule}`, paddingBottom: 8 }}>
      {creative.title}
    </div>
    <div style={{ marginTop: 14 }}>
      {pageRows.map((item, i) => (
        <div key={item.id} style={{ height: ROW, display: "flex", alignItems: "center", fontSize: 22, position: "relative", whiteSpace: "nowrap" }}>
          {(i === highlight || marks[i] > 0) && (
            <div style={{ position: "absolute", left: -12, right: -12, top: 10, bottom: 10, background: colors.accent, opacity: 0.22 * (i === highlight ? highlightAlpha : marks[i]), transform: "skewX(-6deg)" }} />
          )}
          <span style={{ color: colors.inkSoft, marginRight: 14 }}>-</span>
          <span style={{ fontWeight: 600, textDecoration: "underline", textDecorationColor: colors.rule, textUnderlineOffset: 5 }}>{item.name}</span>
          <span style={{ color: colors.inkSoft, margin: "0 12px" }}>-</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.description}</span>
        </div>
      ))}
    </div>
    {more && data.list.sections.filter((sec) => sec.id !== "creative").map((sec) => (
      <div key={sec.id} style={{ height: SECTION_H }}>
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 34, paddingTop: 30, borderBottom: `2px solid ${colors.rule}`, paddingBottom: 8 }}>{sec.title}</div>
        {sec.sample.map((item) => <Row key={item.id} item={item} />)}
      </div>
    ))}
  </div>
);
