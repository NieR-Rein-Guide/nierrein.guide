import SVG from "react-inlinesvg";
import type { JSX } from "react";

const FADE_OUTER_LEFT = "linear-gradient(to right, transparent, black 45%)";
const FADE_OUTER_RIGHT = "linear-gradient(to left, transparent, black 45%)";

export default function OverlapTitle({
  children,
}: {
  children: string;
}): JSX.Element {
  return (
    <div className="pointer-events-none absolute top-1 left-1/2 flex w-full -translate-x-1/2 -translate-y-1/2 items-center justify-center">
      <span
        className="hidden min-w-0 shrink xl:block"
        style={{
          maskImage: FADE_OUTER_LEFT,
          WebkitMaskImage: FADE_OUTER_LEFT,
        }}
        aria-hidden="true"
      >
        <SVG
          src="/decorations/line-left-arrow.svg"
          className="w-42 max-w-full"
        />
      </span>
      <h2 className="shrink-0 bg-grey-dark px-6 text-center text-2xl text-shadow whitespace-nowrap">
        {children}
      </h2>
      <span
        className="hidden min-w-0 shrink xl:block"
        style={{
          maskImage: FADE_OUTER_RIGHT,
          WebkitMaskImage: FADE_OUTER_RIGHT,
        }}
        aria-hidden="true"
      >
        <SVG
          src="/decorations/line-right-arrow.svg"
          className="w-42 max-w-full"
        />
      </span>
    </div>
  );
}
