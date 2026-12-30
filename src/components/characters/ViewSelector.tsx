"use client";

import { useRef, useState, useEffect, type JSX } from "react";
import { useSpring, animated } from "@react-spring/web";
import classNames from "classnames";
import { MdTableRows, MdGridView, MdViewComfy } from "react-icons/md";
import { useReducedMotion } from "@utils/useReducedMotion";
import { trackEvent } from "@utils/umami";

export type ViewType = "table" | "grid" | "compact";

interface ViewOption {
  value: ViewType;
  label: string;
  icon: JSX.Element;
}

const OPTIONS: ViewOption[] = [
  { value: "table", label: "Table", icon: <MdTableRows size={14} /> },
  { value: "grid", label: "Grid", icon: <MdGridView size={14} /> },
  { value: "compact", label: "Compact", icon: <MdViewComfy size={14} /> },
];

interface ViewSelectorProps {
  value: ViewType;
  onChange: (value: ViewType) => void;
}

export default function ViewSelector({
  value,
  onChange,
}: ViewSelectorProps): JSX.Element {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
  });

  const activeIndex = OPTIONS.findIndex((o) => o.value === value);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const buttons = container.querySelectorAll<HTMLButtonElement>(
      "[data-view-option]",
    );
    const activeButton = buttons[activeIndex];
    if (!activeButton) return;

    setIndicatorStyle({
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
    });
  }, [activeIndex, value]);

  const spring = useSpring({
    left: indicatorStyle.left,
    width: indicatorStyle.width,
    config: reducedMotion
      ? { duration: 0 }
      : { tension: 400, friction: 35 },
  });

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center bg-grey-dark border border-beige/20 rounded-none p-0.5"
      role="tablist"
      aria-label="View mode"
    >
      <animated.div
        className="absolute top-0.5 bottom-0.5 bg-beige/15 border border-beige/40 pointer-events-none"
        style={{
          left: spring.left,
          width: spring.width,
        }}
        aria-hidden="true"
      />

      {OPTIONS.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            data-view-option
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              trackEvent("view-change", {
                from: value,
                to: option.value,
              });
              onChange(option.value);
            }}
            className={classNames(
              "relative z-10 flex items-center gap-x-1 px-3 py-1 text-xs font-labor transition-colors duration-150 cursor-pointer",
              "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
              isActive
                ? "text-beige-active"
                : "text-beige-inactive hover:text-beige transition-colors duration-150",
            )}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
