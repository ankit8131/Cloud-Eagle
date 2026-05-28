import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Data Grid",
  description: "Editable data table with virtual scrolling, sorting, filtering",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
