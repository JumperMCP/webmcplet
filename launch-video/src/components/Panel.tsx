import React from "react";
import { colors, fonts } from "../theme";
import { Rough, Sketch } from "./Rough";

// WebMCPlet's search panel, drawn: a dialog over the page with tabs.
export const PANEL = { w: 1000, h: 640 };

export const Panel: React.FC<{ tab: "Search" | "Ask"; p: number; children: React.ReactNode }> = ({ tab, p, children }) => (
  <div style={{ position: "absolute", left: (1500 - PANEL.w) / 2, top: 90, width: PANEL.w, height: PANEL.h, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})` }}>
    <div style={{ position: "absolute", inset: 0, background: colors.page, border: `3px solid ${colors.ink}`, boxShadow: `12px 12px 0 ${colors.ink}`, padding: "24px 34px", fontFamily: fonts.mono, color: colors.ink, overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 18 }}>
        {(["Search", "Ask"] as const).map((t) => (
          <div key={t} style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 24, padding: "6px 18px", borderRadius: 0,
            background: t === tab ? colors.ink : "transparent", color: t === tab ? colors.paper : colors.inkSoft }}>{t}</div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 16, color: colors.inkSoft }}>WebMCPlet</div>
      </div>
      {children}
    </div>
    <Sketch width={PANEL.w} height={PANEL.h}><Rough shape={{ kind: "rect", x: 0, y: 0, w: PANEL.w, h: PANEL.h }} seed={101} strokeWidth={3} /></Sketch>
  </div>
);

export const Field: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ border: `2px solid ${colors.ink}`, borderRadius: 0, padding: "10px 16px", fontSize: 26, ...style }}>{children}</div>
);

export const ResultRow: React.FC<{ name: string; description: string; p: number }> = ({ name, description, p }) => (
  <div style={{ padding: "12px 0", borderBottom: `1.5px solid ${colors.paperShade}`, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
    <div style={{ fontSize: 24, fontWeight: 600, textDecoration: "underline", textDecorationColor: colors.accent, textUnderlineOffset: 5 }}>{name}</div>
    <div style={{ fontSize: 19, color: colors.inkSoft, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{description}</div>
  </div>
);

/**
 * The corner button the panel opens from, styled like the WebMCP trigger on
 * webmcp.dev: a small blue rounded square with a search glyph. Its box is
 * SEARCH_BTN px square.
 */
export const SEARCH_BTN = 76;
export const CornerButton: React.FC<{ x: number; y: number; scale?: number; pressed?: number; size?: number }> = ({ x, y, scale = 1, pressed = 0, size = SEARCH_BTN }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size, transform: `scale(${scale * (1 - pressed * 0.1)})`, background: "rgb(0, 123, 255)", borderRadius: size * 0.13,
    display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `${size * 0.06}px ${size * 0.06}px 0 ${colors.ink}` }}>
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round">
      <circle cx="10" cy="10" r="6.5" />
      <line x1="15" y1="15" x2="21" y2="21" />
    </svg>
  </div>
);
