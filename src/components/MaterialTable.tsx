"use client";

import MaterialTable, { type MaterialTableProps } from "@material-table/core";
import { useMemo, type JSX } from "react";

/**
 * MaterialTable otherwise generates a random UUID for every row during render.
 * Stable IDs keep prerendered HTML deterministic and preserve row state.
 */
export default function StableMaterialTable<RowData extends object>(
  props: MaterialTableProps<RowData>,
): JSX.Element {
  const { data = [], title = "table", ...rest } = props;
  const tableKey = String(title);
  const stableData = useMemo<MaterialTableProps<RowData>["data"]>(() => {
    if (!Array.isArray(data)) return data;

    return data.map((row, index) => {
      const rowWithIds = row as RowData & { id?: unknown; uuid?: unknown };

      return {
        ...row,
        id: rowWithIds.id ?? `${tableKey}-${index}`,
        uuid: rowWithIds.uuid ?? `${tableKey}-${index}`,
      };
    });
  }, [data, tableKey]);

  return <MaterialTable<RowData> {...rest} title={title} data={stableData} />;
}
