"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { generateEmployees } from "./mockData";
import type { Employee, Filters, SortRule } from "./types";

const ROW_COUNT = 10000;

type RowEdit = Partial<Employee>;

type State = {
  rows: Employee[];
  edits: Record<number, RowEdit>;
  history: Record<number, RowEdit[]>;
  sort: SortRule[];
  filters: Filters;
  page: number;
  pageSize: number;
  useVirtual: boolean;
};

type Action =
  | { type: "set_cell"; id: number; key: keyof Employee; value: string | number }
  | { type: "save_row"; id: number }
  | { type: "cancel_row"; id: number }
  | { type: "undo_row"; id: number }
  | { type: "toggle_sort"; key: keyof Employee }
  | { type: "clear_sort" }
  | { type: "set_filter"; key: keyof Employee; value: string }
  | { type: "clear_filters" }
  | { type: "set_page"; page: number }
  | { type: "set_page_size"; pageSize: number }
  | { type: "set_view"; useVirtual: boolean };

function initState(): State {
  return {
    rows: generateEmployees(ROW_COUNT),
    edits: {},
    history: {},
    sort: [],
    filters: {},
    page: 0,
    pageSize: 50,
    useVirtual: true,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "set_cell": {
      const prevEdit = state.edits[action.id] ?? {};
      return {
        ...state,
        edits: {
          ...state.edits,
          [action.id]: { ...prevEdit, [action.key]: action.value },
        },
      };
    }
    case "save_row": {
      const edit = state.edits[action.id];
      if (!edit) return state;
      const idx = state.rows.findIndex((r) => r.id === action.id);
      if (idx === -1) return state;
      const prev = state.rows[idx];
      const snapshot: RowEdit = {};
      (Object.keys(edit) as (keyof Employee)[]).forEach((k) => {
        // @ts-expect-error narrow key
        snapshot[k] = prev[k];
      });
      const nextRows = state.rows.slice();
      nextRows[idx] = { ...prev, ...edit };
      const nextEdits = { ...state.edits };
      delete nextEdits[action.id];
      const stack = state.history[action.id] ?? [];
      return {
        ...state,
        rows: nextRows,
        edits: nextEdits,
        history: { ...state.history, [action.id]: [...stack, snapshot] },
      };
    }
    case "cancel_row": {
      if (!state.edits[action.id]) return state;
      const nextEdits = { ...state.edits };
      delete nextEdits[action.id];
      return { ...state, edits: nextEdits };
    }
    case "undo_row": {
      const stack = state.history[action.id];
      if (!stack || stack.length === 0) return state;
      const last = stack[stack.length - 1];
      const idx = state.rows.findIndex((r) => r.id === action.id);
      if (idx === -1) return state;
      const nextRows = state.rows.slice();
      nextRows[idx] = { ...nextRows[idx], ...last };
      const nextStack = stack.slice(0, -1);
      return {
        ...state,
        rows: nextRows,
        history: { ...state.history, [action.id]: nextStack },
      };
    }
    case "toggle_sort": {
      const existing = state.sort.find((s) => s.key === action.key);
      let nextSort: SortRule[];
      if (!existing) {
        nextSort = [...state.sort, { key: action.key, dir: "asc" }];
      } else if (existing.dir === "asc") {
        nextSort = state.sort.map((s) =>
          s.key === action.key ? { ...s, dir: "desc" } : s
        );
      } else {
        nextSort = state.sort.filter((s) => s.key !== action.key);
      }
      return { ...state, sort: nextSort, page: 0 };
    }
    case "clear_sort":
      return { ...state, sort: [], page: 0 };
    case "set_filter":
      return {
        ...state,
        filters: { ...state.filters, [action.key]: action.value },
        page: 0,
      };
    case "clear_filters":
      return { ...state, filters: {}, page: 0 };
    case "set_page":
      return { ...state, page: action.page };
    case "set_page_size":
      return { ...state, pageSize: action.pageSize, page: 0 };
    case "set_view":
      return { ...state, useVirtual: action.useVirtual };
    default:
      return state;
  }
}

type Ctx = {
  state: State;
  derivedRows: Employee[];
  unsavedCount: number;
  setCell: (id: number, key: keyof Employee, value: string | number) => void;
  saveRow: (id: number) => void;
  cancelRow: (id: number) => void;
  undoRow: (id: number) => void;
  toggleSort: (key: keyof Employee) => void;
  clearSort: () => void;
  setFilter: (key: keyof Employee, value: string) => void;
  clearFilters: () => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setView: (v: boolean) => void;
  getCellValue: (id: number, key: keyof Employee) => string | number;
  hasRowEdits: (id: number) => boolean;
  hasRowHistory: (id: number) => boolean;
};

const TableCtx = createContext<Ctx | null>(null);

export function TableProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState);

  const rowIndex = useMemo(() => {
    const m = new Map<number, Employee>();
    for (const r of state.rows) m.set(r.id, r);
    return m;
  }, [state.rows]);

  const derivedRows = useMemo(() => {
    const filters = state.filters;
    const activeFilterKeys = (Object.keys(filters) as (keyof Employee)[]).filter(
      (k) => filters[k] !== undefined && filters[k] !== ""
    );
    let arr: Employee[] = state.rows;
    if (activeFilterKeys.length > 0) {
      arr = arr.filter((row) => {
        for (const k of activeFilterKeys) {
          const f = (filters[k] ?? "").toString().trim().toLowerCase();
          if (!f) continue;
          const v = row[k];
          if (typeof v === "number") {
            if (!String(v).includes(f)) return false;
          } else if (!String(v).toLowerCase().includes(f)) {
            return false;
          }
        }
        return true;
      });
    }
    if (state.sort.length > 0) {
      const sort = state.sort;
      arr = arr.slice().sort((a, b) => {
        for (const rule of sort) {
          const av = a[rule.key];
          const bv = b[rule.key];
          let cmp = 0;
          if (typeof av === "number" && typeof bv === "number") {
            cmp = av - bv;
          } else {
            cmp = String(av).localeCompare(String(bv));
          }
          if (cmp !== 0) return rule.dir === "asc" ? cmp : -cmp;
        }
        return 0;
      });
    }
    return arr;
  }, [state.rows, state.filters, state.sort]);

  const unsavedCount = useMemo(() => Object.keys(state.edits).length, [state.edits]);

  const unsavedRef = useRef(unsavedCount);
  unsavedRef.current = unsavedCount;
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (unsavedRef.current > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const setCell = useCallback(
    (id: number, key: keyof Employee, value: string | number) =>
      dispatch({ type: "set_cell", id, key, value }),
    []
  );
  const saveRow = useCallback((id: number) => dispatch({ type: "save_row", id }), []);
  const cancelRow = useCallback((id: number) => dispatch({ type: "cancel_row", id }), []);
  const undoRow = useCallback((id: number) => dispatch({ type: "undo_row", id }), []);
  const toggleSort = useCallback(
    (key: keyof Employee) => dispatch({ type: "toggle_sort", key }),
    []
  );
  const clearSort = useCallback(() => dispatch({ type: "clear_sort" }), []);
  const setFilter = useCallback(
    (key: keyof Employee, value: string) => dispatch({ type: "set_filter", key, value }),
    []
  );
  const clearFilters = useCallback(() => dispatch({ type: "clear_filters" }), []);
  const setPage = useCallback((page: number) => dispatch({ type: "set_page", page }), []);
  const setPageSize = useCallback(
    (pageSize: number) => dispatch({ type: "set_page_size", pageSize }),
    []
  );
  const setView = useCallback(
    (useVirtual: boolean) => dispatch({ type: "set_view", useVirtual }),
    []
  );

  const getCellValue = useCallback(
    (id: number, key: keyof Employee): string | number => {
      const edit = state.edits[id];
      if (edit && key in edit) return edit[key] as string | number;
      const row = rowIndex.get(id);
      return row ? (row[key] as string | number) : "";
    },
    [state.edits, rowIndex]
  );

  const hasRowEdits = useCallback(
    (id: number) => Boolean(state.edits[id]),
    [state.edits]
  );
  const hasRowHistory = useCallback(
    (id: number) => (state.history[id]?.length ?? 0) > 0,
    [state.history]
  );

  const value: Ctx = {
    state,
    derivedRows,
    unsavedCount,
    setCell,
    saveRow,
    cancelRow,
    undoRow,
    toggleSort,
    clearSort,
    setFilter,
    clearFilters,
    setPage,
    setPageSize,
    setView,
    getCellValue,
    hasRowEdits,
    hasRowHistory,
  };

  return <TableCtx.Provider value={value}>{children}</TableCtx.Provider>;
}

export function useTable(): Ctx {
  const ctx = useContext(TableCtx);
  if (!ctx) throw new Error("useTable must be used inside TableProvider");
  return ctx;
}
