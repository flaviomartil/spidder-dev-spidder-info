import { ImageResponse } from "next/og";
import {
  MARK_BODY,
  MARK_RED,
  MARK_RED_SHADE,
  MARK_VIEWBOX,
  WORDMARK_INK,
  WORDMARK_RED,
  WORDMARK_VIEWBOX,
} from "@/components/brand/paths";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const svg = (body: string, viewBox: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`)}`;

const mark = svg(
  `<path fill="#0B0B0D" fill-rule="evenodd" stroke="#E40C1C" stroke-width="9" stroke-linejoin="round" paint-order="stroke" d="${MARK_BODY}"/><path fill="#E40C1C" fill-rule="evenodd" d="${MARK_RED}"/><path fill="#C70A14" fill-rule="evenodd" d="${MARK_RED_SHADE}"/>`,
  MARK_VIEWBOX,
);
const wordmark = svg(
  `<path fill="#F4F4F5" fill-rule="evenodd" d="${WORDMARK_INK}"/><path fill="#E40C1C" fill-rule="evenodd" d="${WORDMARK_RED}"/>`,
  WORDMARK_VIEWBOX,
);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          background: "radial-gradient(circle at 78% 40%, #3a0509 0%, #050507 55%)",
          color: "#F4F4F5",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <img src={wordmark} width={300} height={72} alt="" />
          <div style={{ marginTop: 48, fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>Web UIs in Python.</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>
            {/* The renderer leaves a gap after each separately coloured word; these margins even it out. */}
            <span>Updated</span>
            <span style={{ color: "#FF3344", marginLeft: 12 }}>surgically</span>
            <span style={{ marginLeft: -16 }}>.</span>
          </div>
          <div style={{ marginTop: 32, fontSize: 28, color: "#A8A8B3", lineHeight: 1.4 }}>
            Web interfaces in pure Python, compiled ahead of time. No virtual DOM.
          </div>
        </div>
        <img src={mark} width={330} height={436} alt="" />
      </div>
    ),
    size,
  );
}
