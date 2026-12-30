"use client";

import { type JSX } from "react";
import { useTransition, animated } from "@react-spring/web";
import { IoClose } from "react-icons/io5";
import { useReducedMotion } from "@utils/useReducedMotion";

interface FilterChipProps {
  label: string;
  onRemove: () => void;
}

export default function FilterChip({
  label,
  onRemove,
}: FilterChipProps): JSX.Element {
  const reducedMotion = useReducedMotion();

  const transitions = useTransition(true, {
    from: reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, transform: "scale(0.8) translateY(-4px)" },
    enter: { opacity: 1, transform: "scale(1) translateY(0px)" },
    leave: reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, transform: "scale(0.8) translateY(-4px)" },
    config: reducedMotion
      ? { duration: 150 }
      : { tension: 400, friction: 30 },
  });

  return transitions(
    (style, mounted) =>
      mounted && (
        <animated.span
          style={style}
          className="inline-flex items-center gap-x-1.5 pl-3 pr-1.5 py-1 text-xs font-labor bg-grey-foreground border border-beige/30 text-beige"
        >
          {label}
          <button
            onClick={onRemove}
            className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-beige/20 text-beige-inactive hover:text-beige-active transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-beige-active"
            aria-label={`Remove ${label} filter`}
          >
            <IoClose size={14} />
          </button>
        </animated.span>
      ),
  );
}
