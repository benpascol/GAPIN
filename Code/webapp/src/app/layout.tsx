import type { Metadata } from "next";
import "./globals.css";
import { AppLayout } from "@/components/layout/AppLayout";

export const metadata: Metadata = {
  title: "GAPIN - Sistem Monitoring Gardu Pintar Berbasis IoT",
  description: "Dashboard Monitoring Kelistrikan Gardu Distribusi, Data Lineage PLN & Machine Learning Analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="h-full overflow-hidden text-slate-900 bg-[#f0f7ff] font-sans">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
