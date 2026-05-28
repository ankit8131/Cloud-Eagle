import { DataTable } from "@/components/DataTable";
import { TableProvider } from "@/lib/TableContext";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Data Grid
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            10,000 rows · inline editing · virtual scroll · multi-column sort & filter
          </p>
        </header>

        <TableProvider>
          <DataTable />
        </TableProvider>

        <footer className="mt-6 text-xs text-slate-400 text-center">
          Click a column header to sort (asc → desc → off). Edit any cell, then Save / Cancel / Undo per row.
        </footer>
      </div>
    </main>
  );
}
