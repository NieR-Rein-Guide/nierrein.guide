import { type JSX } from "react";
import { FiGlobe } from "react-icons/fi";

export function JapanFlag({ size = 16 }: { size?: number }): JSX.Element {
  const height = size;
  const width = size * 1.5;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 30 20"
      fill="none"
      aria-hidden="true"
    >
      <rect width="30" height="20" rx="2" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#BC002D" />
    </svg>
  );
}

export const REGION_OPTIONS = [
  { value: "GLOBAL", label: "Global", icon: <FiGlobe size={16} /> },
  { value: "JP", label: "Japan", icon: <JapanFlag size={16} /> },
] as const;

export type RegionValue = (typeof REGION_OPTIONS)[number]["value"];
