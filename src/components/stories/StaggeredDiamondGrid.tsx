"use client";

import type { JSX } from "react";
import classNames from "classnames";
import { CDN_URL } from "@config/constants";

export interface DiamondGridItem {
  id: number;
  name: string;
  imagePath?: string | null;
}

interface StaggeredDiamondGridProps {
  items: DiamondGridItem[];
  selectedId: number;
  onSelect: (id: number) => void;
  ariaLabel: string;
}

const ITEMS_PER_ROW = 7;

export default function StaggeredDiamondGrid({
  items,
  selectedId,
  onSelect,
  ariaLabel,
}: StaggeredDiamondGridProps): JSX.Element {
  const rows: DiamondGridItem[][] = [];
  for (let i = 0; i < items.length; i += ITEMS_PER_ROW) {
    rows.push(items.slice(i, i + ITEMS_PER_ROW));
  }

  return (
    <div className="diamond-grid" role="tablist" aria-label={ariaLabel}>
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={classNames(
            "diamond-grid__row",
            rowIndex % 2 === 1 && "diamond-grid__row--offset",
          )}
          role="presentation"
        >
          {row.map((item) => (
            <div key={item.id} className="diamond-grid__item">
              <button
                role="tab"
                aria-selected={item.id === selectedId}
                aria-label={item.name}
                className={classNames(
                  "diamond-grid__button",
                  item.id === selectedId && "diamond-grid__button--active",
                )}
                onClick={() => onSelect(item.id)}
              >
                <span className="diamond-grid__content">
                  {item.imagePath && (
                    <img
                      className="diamond-grid__image"
                      src={`${CDN_URL}${item.imagePath}`}
                      alt=""
                      loading="lazy"
                    />
                  )}
                </span>
              </button>
              <span className="diamond-grid__name">{item.name}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
