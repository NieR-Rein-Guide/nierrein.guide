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
      <div className="hidden xl:flex justify-start">
        <SVG src="/decorations/line-left-arrow.svg" className={svgClass} />
      </div>
      <div className={classNames("flex relative w-full px-7", containerClass)}>
        {children}
      </div>
      <div className="hidden xl:flex justify-end">
        <SVG src="/decorations/line-right-arrow.svg" className={svgClass} />
      </div>
    </div>
  );
}
