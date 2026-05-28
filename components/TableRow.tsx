"use client";

import { memo, type CSSProperties } from "react";
import { ACTIONS_WIDTH, COLUMNS, TOTAL_COL_WIDTH } from "@/lib/columns";
import { useTable } from "@/lib/TableContext";
import { EditableCell } from "./EditableCell";
import { RowActions } from "./RowActions";

type Props = {
  index: number;
  style?: CSSProperties;
  rowId: number;
};

function RowInner({ style, rowId }: Props) {
  const { hasRowEdits } = useTable();
  const dirty = hasRowEdits(rowId);
  const totalWidth = TOTAL_COL_WIDTH + ACTIONS_WIDTH;

  return (
    <div
      style={{ ...style, width: totalWidth }}
      className={`flex items-stretch border-b border-slate-200 bg-white ${
        dirty ? "bg-yellow-50" : ""
      } hover:bg-slate-50`}
    >
      {COLUMNS.map((col) => (
        <div
          key={col.key}
          style={{ width: col.width }}
          className="flex items-center"
        >
          <EditableCell id={rowId} column={col} />
        </div>
      ))}
      <div
        style={{ width: ACTIONS_WIDTH }}
        className="flex items-center justify-end"
      >
        <RowActions id={rowId} />
      </div>
    </div>
  );
}

export const TableRow = memo(RowInner);
