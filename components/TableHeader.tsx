"use client";

import { useTable } from "@/lib/TableContext";
import { ACTIONS_WIDTH, COLUMNS, TOTAL_COL_WIDTH } from "@/lib/columns";
import type { Employee } from "@/lib/types";

export function TableHeader() {
  const { state, toggleSort, setFilter } = useTable();
  const totalWidth = TOTAL_COL_WIDTH + ACTIONS_WIDTH;

  return (
    <div
      className="sticky top-0 z-10 bg-slate-100 border-b border-slate-300"
      style={{ width: totalWidth }}
    >
      <div className="flex">
        {COLUMNS.map((col) => {
          const sortRule = state.sort.find((s) => s.key === col.key);
          return (
            <button
              key={col.key}
              onClick={() => toggleSort(col.key)}
              style={{ width: col.width }}
              className="flex items-center gap-1 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-200 border-r border-slate-300"
            >
              <span>{col.label}</span>
              <span className="text-slate-500">
                {sortRule ? (sortRule.dir === "asc" ? "▲" : "▼") : "⇅"}
              </span>
            </button>
          );
        })}
        <div
          style={{ width: ACTIONS_WIDTH }}
          className="flex items-center justify-end px-3 py-2 text-xs font-medium text-slate-700"
        >
          Actions
        </div>
      </div>
      <div className="flex border-t border-slate-300 bg-white">
        {COLUMNS.map((col) => (
          <div key={col.key} style={{ width: col.width }} className="px-2 py-1 border-r border-slate-200">
            <input
              type="text"
              placeholder={`Filter ${col.label.toLowerCase()}`}
              value={state.filters[col.key] ?? ""}
              onChange={(e) => setFilter(col.key as keyof Employee, e.target.value)}
              className="w-full px-2 py-1 text-xs border border-slate-300 focus:outline-none focus:border-slate-500 bg-white"
            />
          </div>
        ))}
        <div style={{ width: ACTIONS_WIDTH }} />
      </div>
    </div>
  );
}
