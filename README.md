# Data Grid

Editable data table on Next.js 14 + TS + Tailwind. 10k rows, inline editing, virtual scroll, multi-sort, per-column filters, CSV export, per-row save/cancel/undo.

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

Needs Node 18.18+.

## What it does

- Inline edit text and number cells. Edits are buffered per row until you hit Save.
- Save / Cancel / Undo on each row. Cancel throws away the buffer. Undo pops the last saved change off a per-row stack, so you can undo more than once.
- Virtual scrolling via `react-window` so 10k rows don't melt the browser.
- Pagination if you'd rather (25 / 50 / 100 / 200 per page). Toggle is in the toolbar.
- Multi-column sort: click a header to cycle asc → desc → off. Multiple columns stack in click order.
- Per-column filter inputs under each header. Substring match for text, includes-string for numbers.
- Clear sort / Clear filters buttons in the toolbar.
- CSV export of whatever's currently filtered + sorted.
- `beforeunload` prompt if you try to close the tab with unsaved edits. Toolbar also shows the unsaved count.
- Dirty rows get an amber outline.
- Headers are buttons, every input has an `aria-label`, focus rings are visible.

## Layout

```
app/
  layout.tsx          # root layout
  page.tsx            # mounts TableProvider + DataTable
  globals.css
components/
  DataTable.tsx       # picks virtual vs paginated body
  TableHeader.tsx     # sticky header + filter row
  TableRow.tsx        # one row, memoized
  EditableCell.tsx    # buffered input, memoized
  RowActions.tsx      # save / cancel / undo
  Toolbar.tsx         # counts, view toggle, clear buttons, CSV
  Pagination.tsx
lib/
  types.ts
  columns.ts          # column defs (label, width, type, editable)
  mockData.ts         # deterministic 10k-row generator
  csv.ts              # CSV with proper quoting
  TableContext.tsx    # useReducer store + derived rows + actions
```

### State

One `useReducer` inside `TableContext`. The store holds:

- `rows` — canonical dataset, committed values only.
- `edits` — pending per-row buffer (`Record<id, Partial<Employee>>`).
- `history` — per-row stack of pre-save snapshots, for undo.
- `sort`, `filters`, `page`, `pageSize`, `useVirtual` — view state.

`derivedRows` (filtered + sorted) is memoized in the provider, `rows` itself is never mutated. `EditableCell` reads through `getCellValue(id, key)` which prefers the buffer over the committed value, so typing in a cell doesn't re-sort or re-filter the list. Save does.

Went with `useReducer` + Context instead of Redux because the surface is small and contained. Either would've been fine.

### Perf

- `react-window` `FixedSizeList`, row height 44px, `overscanCount={8}`.
- `TableRow`, `EditableCell`, `RowActions` are all `React.memo`. Callbacks from the reducer are stable, so editing one row doesn't re-render the others.
- Provider builds a `Map<id, Employee>` once per dataset change so `getCellValue` is O(1).
- Mock data is deterministic (no `Math.random`), so SSR and hydration match.

## Things I didn't do

- Number filters are substring, not range. Typing `5` matches any salary with a 5 in it. A min/max would be a small addition.
- No column resize or reorder. Widths are fixed in `lib/columns.ts`.
- No horizontal virtualization — all 7 columns render. Fine here, but at 50+ columns you'd want `VariableSizeGrid`.
- CSV export isn't streamed — builds the whole string in memory. Fine for 10k, not for millions.
- Undo is per-row, no global undo across rows.
- No validation on email edits. The brief didn't ask for it.
- No persistence. Refresh resets everything. `localStorage` in the reducer would be straightforward.

## Stack

Next.js 14.2, React 18, TypeScript, Tailwind, `react-window`, Context + `useReducer`.
