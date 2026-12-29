import classNames from "classnames";
import SVG from "react-inlinesvg";

import type { JSX } from "react";

export default function Lines({
  children,
  className = "",
  containerClass = "",
  svgClass = "",
}): JSX.Element {
  return (
    <div
      className={classNames(
        "flex justify-between items-center w-full",
        className
      )}
    >
      <div className="hidden xl:flex justify-start min-w-0">
        <SVG
          src="/decorations/line-left-arrow.svg"
          className={classNames("min-w-0 max-w-full", svgClass)}
        />
      </div>
      <div className={classNames("flex relative flex-1 px-7", containerClass)}>
        {children}
      </div>
      <div className="hidden xl:flex justify-end min-w-0">
        <SVG
          src="/decorations/line-right-arrow.svg"
          className={classNames("min-w-0 max-w-full", svgClass)}
        />
      </div>
    </div>
  );
}
