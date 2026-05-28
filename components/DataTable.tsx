"use client";

import { useMemo, useRef } from "react";
import { FixedSizeList, type ListChildComponentProps } from "react-window";
import { useTable } from "@/lib/TableContext";
import { ACTIONS_WIDTH, TOTAL_COL_WIDTH } from "@/lib/columns";
import { TableHeader } from "./TableHeader";
import { TableRow } from "./TableRow";
import { Toolbar } from "./Toolbar";
import { Pagination } from "./Pagination";

const ROW_HEIGHT = 44;
const VIRTUAL_HEIGHT = 560;

export function DataTable() {
  const { state, derivedRows } = useTable();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const pageRows = useMemo(() => {
    if (state.useVirtual) return derivedRows;
    const start = state.page * state.pageSize;
    return derivedRows.slice(start, start + state.pageSize);
  }, [derivedRows, state.useVirtual, state.page, state.pageSize]);

  const Row = ({ index, style }: ListChildComponentProps) => {
    const row = pageRows[index];
    if (!row) return null;
    return <TableRow index={index} style={style} rowId={row.id} />;
  };

  const totalWidth = TOTAL_COL_WIDTH + ACTIONS_WIDTH;

  return (
    <div className="bg-white border border-slate-300">
      <Toolbar />

      <div
        ref={scrollRef}
        className="overflow-x-auto overflow-y-hidden"
        style={{ maxWidth: "100%" }}
      >
        <div style={{ width: totalWidth, minWidth: "100%" }}>
          <TableHeader />

          {state.useVirtual ? (
            pageRows.length === 0 ? (
              <EmptyState />
            ) : (
              <FixedSizeList
                height={VIRTUAL_HEIGHT}
                itemCount={pageRows.length}
                itemSize={ROW_HEIGHT}
                width={totalWidth}
                overscanCount={8}
              >
                {Row}
              </FixedSizeList>
            )
          ) : pageRows.length === 0 ? (
            <EmptyState />
          ) : (
            <div>
              {pageRows.map((r, i) => (
                <TableRow
                  key={r.id}
                  index={i}
                  rowId={r.id}
                  style={{ height: ROW_HEIGHT }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {!state.useVirtual && <Pagination total={derivedRows.length} />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <div className="text-4xl mb-2">∅</div>
      <p className="text-sm">No rows match the current filters.</p>
    </div>
  );
}
