"use client";

import { useEffect, useState } from "react";

interface GridColumnsConfig {
  base: number;
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

const BREAKPOINTS = {
  xs: 475,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

function computeColumns(config: GridColumnsConfig): number {
  if (typeof window === "undefined") return config.base;
  const w = window.innerWidth;
  if (config.xl !== undefined && w >= BREAKPOINTS.xl) return config.xl;
  if (config.lg !== undefined && w >= BREAKPOINTS.lg) return config.lg;
  if (config.md !== undefined && w >= BREAKPOINTS.md) return config.md;
  if (config.sm !== undefined && w >= BREAKPOINTS.sm) return config.sm;
  if (config.xs !== undefined && w >= BREAKPOINTS.xs) return config.xs;
  return config.base;
}

export function useGridColumns(config: GridColumnsConfig): number {
  const [columns, setColumns] = useState(() => computeColumns(config));

  useEffect(() => {
    setColumns(computeColumns(config));
    const handleResize = () => setColumns(computeColumns(config));
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [config.base, config.xs, config.sm, config.md, config.lg, config.xl]);

  return columns;
}
