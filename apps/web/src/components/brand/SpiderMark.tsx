import { MARK_BODY, MARK_RED, MARK_RED_SHADE, MARK_VIEWBOX } from "./paths";

type Variant =
  /** Black body with a red edge: the glowing logo, for dark grounds. */
  | "outline"
  /** Light body, red details: small sizes on dark grounds. */
  | "light"
  /** The original artwork: black body on light grounds. */
  | "dark";

type Props = {
  variant?: Variant;
  className?: string;
  title?: string;
};

export function SpiderMark({ variant = "outline", className, title }: Props) {
  const body = variant === "light" ? "#F4F4F5" : "#0B0B0D";
  const edge =
    variant === "outline"
      ? { stroke: "#E40C1C", strokeWidth: 9, strokeLinejoin: "round" as const, paintOrder: "stroke" }
      : {};

  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path fill={body} fillRule="evenodd" d={MARK_BODY} {...edge} />
      <path fill="#E40C1C" fillRule="evenodd" d={MARK_RED} />
      <path fill="#C70A14" fillRule="evenodd" d={MARK_RED_SHADE} />
    </svg>
  );
}
