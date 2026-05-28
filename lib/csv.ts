import type { Employee } from "./types";
import { COLUMNS } from "./columns";

function escapeCell(v: string | number): string {
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function downloadCsv(rows: Employee[], filename = "table.csv"): void {
  const header = COLUMNS.map((c) => escapeCell(c.label)).join(",");
  const lines = rows.map((r) =>
    COLUMNS.map((c) => escapeCell(r[c.key] as string | number)).join(",")
  );
  const blob = new Blob([header + "\n" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
