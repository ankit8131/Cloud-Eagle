"use client";

import { memo, useCallback, type ChangeEvent } from "react";
import { useTable } from "@/lib/TableContext";
import type { Column, Employee } from "@/lib/types";

type Props = {
  id: number;
  column: Column;
};

function EditableCellInner({ id, column }: Props) {
  const { getCellValue, setCell } = useTable();
  const value = getCellValue(id, column.key);

  const onChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (column.type === "number") {
        const num = raw === "" ? 0 : Number(raw);
        if (Number.isNaN(num)) return;
        setCell(id, column.key, num);
      } else {
        setCell(id, column.key, raw);
      }
    },
    [column.key, column.type, id, setCell]
  );

  if (!column.editable) {
    return (
      <div
        className="px-3 py-2 text-sm text-slate-600 truncate"
        title={String(value)}
      >
        {column.type === "number" && column.key === "salary"
          ? `$${(value as number).toLocaleString()}`
          : String(value)}
      </div>
    );
  }

  return (
    <input
      type={column.type === "number" ? "number" : "text"}
      value={String(value)}
      onChange={onChange}
      className="w-full h-full px-2 py-1 text-sm bg-transparent text-slate-800 outline-none border border-transparent focus:border-slate-400 focus:bg-white"
      aria-label={`Edit ${column.label} for row ${id}`}
    />
  );
}

export const EditableCell = memo(EditableCellInner);
