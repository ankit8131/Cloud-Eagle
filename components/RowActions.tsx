"use client";

import { memo } from "react";
import { useTable } from "@/lib/TableContext";

type Props = { id: number };

function RowActionsInner({ id }: Props) {
  const { saveRow, cancelRow, undoRow, hasRowEdits, hasRowHistory } = useTable();
  const dirty = hasRowEdits(id);
  const canUndo = hasRowHistory(id);

  return (
    <div className="flex items-center justify-end gap-1 px-2">
      <button
        onClick={() => saveRow(id)}
        disabled={!dirty}
        className="text-xs px-2 py-0.5 border border-slate-400 bg-slate-200 text-slate-800 hover:bg-slate-300 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed"
      >
        Save
      </button>
      <button
        onClick={() => cancelRow(id)}
        disabled={!dirty}
        className="text-xs px-2 py-0.5 border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
      >
        Cancel
      </button>
      <button
        onClick={() => undoRow(id)}
        disabled={!canUndo}
        title="Undo last save"
        className="text-xs px-2 py-0.5 border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
      >
        Undo
      </button>
    </div>
  );
}

export const RowActions = memo(RowActionsInner);
