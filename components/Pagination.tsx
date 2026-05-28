"use client";

import { useTable } from "@/lib/TableContext";

export function Pagination({ total }: { total: number }) {
  const { state, setPage } = useTable();
  const pageCount = Math.max(1, Math.ceil(total / state.pageSize));
  const page = Math.min(state.page, pageCount - 1);
  const from = total === 0 ? 0 : page * state.pageSize + 1;
  const to = Math.min(total, (page + 1) * state.pageSize);

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 bg-slate-50 border-t border-slate-300">
      <span className="text-xs text-slate-500">
        {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setPage(0)}
          disabled={page === 0}
          className="px-2.5 py-1 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:text-slate-300 disabled:cursor-not-allowed"
        >
          « First
        </button>
        <button
          onClick={() => setPage(Math.max(0, page - 1))}
          disabled={page === 0}
          className="px-2.5 py-1 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:text-slate-300 disabled:cursor-not-allowed"
        >
          ‹ Prev
        </button>
        <span className="px-2.5 py-1 text-xs text-slate-700">
          Page <strong>{page + 1}</strong> of {pageCount}
        </span>
        <button
          onClick={() => setPage(Math.min(pageCount - 1, page + 1))}
          disabled={page >= pageCount - 1}
          className="px-2.5 py-1 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:text-slate-300 disabled:cursor-not-allowed"
        >
          Next ›
        </button>
        <button
          onClick={() => setPage(pageCount - 1)}
          disabled={page >= pageCount - 1}
          className="px-2.5 py-1 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:text-slate-300 disabled:cursor-not-allowed"
        >
          Last »
        </button>
      </div>
    </div>
  );
}
