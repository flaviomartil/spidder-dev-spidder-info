import clsx from "clsx";
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ eyebrow, title, children, align = "left", className }: Props) {
  return (
    <Reveal className={clsx("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
        {title}
      </h2>
      {children && <div className="mt-5 text-[16.5px] leading-relaxed text-pretty text-silk-2">{children}</div>}
    </Reveal>
  );
}
