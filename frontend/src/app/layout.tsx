import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "DocPilot", description: "Ask your PDFs, with page citations" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
