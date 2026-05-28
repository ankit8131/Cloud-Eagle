import type { Column } from "./types";

export const COLUMNS: Column[] = [
  { key: "id", label: "ID", type: "number", width: 70, editable: false },
  { key: "name", label: "Name", type: "text", width: 180, editable: true },
  { key: "email", label: "Email", type: "text", width: 260, editable: true },
  { key: "department", label: "Department", type: "text", width: 160, editable: true },
  { key: "role", label: "Role", type: "text", width: 160, editable: true },
  { key: "salary", label: "Salary", type: "number", width: 130, editable: true },
  { key: "quantity", label: "Qty", type: "number", width: 90, editable: true },
];

export const TOTAL_COL_WIDTH = COLUMNS.reduce((s, c) => s + c.width, 0);

export const ACTIONS_WIDTH = 220;
