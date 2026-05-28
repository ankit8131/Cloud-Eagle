"use client";

import { useTable } from "@/lib/TableContext";
import { downloadCsv } from "@/lib/csv";

export function Toolbar() {
  const {
    state,
    derivedRows,
    unsavedCount,
    clearFilters,
    clearSort,
    setView,
    setPageSize,
  } = useTable();

  const hasFilters = Object.values(state.filters).some((v) => v && v !== "");
  const hasSort = state.sort.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-3 px-3 py-2 bg-slate-100 border-b border-slate-300">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-700">
          {derivedRows.length.toLocaleString()}
        </span>
        <span className="text-sm text-slate-500">
          of {state.rows.length.toLocaleString()} rows
        </span>
        {unsavedCount > 0 && (
          <span className="ml-2 px-1.5 py-0.5 text-xs border border-yellow-400 bg-yellow-50 text-yellow-800">
            {unsavedCount} unsaved
          </span>
        )}
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <div className="inline-flex border border-slate-300">
          <button
            onClick={() => setView(true)}
            className={`px-2 py-1 text-xs ${
              state.useVirtual
                ? "bg-slate-600 text-white"
                : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Virtual scroll
          </button>
          <button
            onClick={() => setView(false)}
            className={`px-2 py-1 text-xs border-l border-slate-300 ${
              !state.useVirtual
                ? "bg-slate-600 text-white"
                : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Pagination
          </button>
        </div>

        {!state.useVirtual && (
          <select
            value={state.pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-2 py-1 text-xs border border-slate-300 bg-white text-slate-700"
            aria-label="Page size"
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        )}

        <button
          onClick={clearSort}
          disabled={!hasSort}
          className="px-2 py-1 text-xs border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          Clear sort
        </button>
        <button
          onClick={clearFilters}
          disabled={!hasFilters}
          className="px-2 py-1 text-xs border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          Clear filters
        </button>
        <button
          onClick={() => downloadCsv(derivedRows, "data-grid-export.csv")}
          className="px-2 py-1 text-xs border border-slate-400 bg-slate-200 text-slate-800 hover:bg-slate-300"
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
