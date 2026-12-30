"use client";

import { useMemo, useState, type JSX, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useGridColumns } from "@hooks/useGridColumns";
import classNames from "classnames";

interface VirtualGridProps<T> {
  items: T[];
  renderItem: (item: T, index?: number) => ReactNode;
  getItemKey: (item: T, index?: number) => string | number;
  isSmall?: boolean;
  className?: string;
  estimateRowHeight?: number;
  stretchItems?: boolean;
}

export default function VirtualGrid<T>({
  items,
  renderItem,
  getItemKey,
  isSmall = false,
  className,
  estimateRowHeight = 300,
  stretchItems = false,
}: VirtualGridProps<T>): JSX.Element {
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);

  const columns = useGridColumns(
    isSmall
      ? { base: 3, xs: 4, md: 5, lg: 6, xl: 8 }
      : stretchItems
        ? { base: 1, xs: 2, md: 3, lg: 5 }
        : { base: 2, xs: 3, md: 4, lg: 6 },
  );

  const rows = useMemo(() => {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += columns) {
      result.push(items.slice(i, i + columns));
    }
    return result;
  }, [items, columns]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElement,
    estimateSize: () => estimateRowHeight,
    overscan: 5,
  });

  const gridClass = isSmall
    ? "grid-cols-3 xs:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4"
    : stretchItems
      ? "grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
      : "grid-cols-2 xs:grid-cols-3 place-items-center md:grid-cols-4 lg:grid-cols-6 gap-8";

  return (
    <div
      ref={setScrollElement}
      className={classNames("mt-8 overflow-y-auto pt-2 [scrollbar-gutter:stable]", className)}
      style={{ maxHeight: "calc(100vh - 220px)" }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: "100%",
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const rowItems = rows[virtualRow.index];
          return (
            <div
              key={virtualRow.key}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: `${estimateRowHeight}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              <div className={classNames("grid", gridClass)}>
                {rowItems.map((item, itemIndex) => {
                  const globalIndex = virtualRow.index * columns + itemIndex;
                  return (
                    <div key={getItemKey(item, globalIndex)} className={stretchItems ? "w-full" : undefined}>
                      {renderItem(item, globalIndex)}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
