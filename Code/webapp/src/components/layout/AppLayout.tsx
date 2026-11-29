"use client";

import React, { useState } from "react";
import { TelemetryProvider } from "@/context/TelemetryContext";
import { Sidebar } from "@/components/navigation/Sidebar";
import { TopNavbar } from "@/components/navigation/TopNavbar";

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <TelemetryProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-[#e0f2fe]/50 via-[#f0f7ff] to-[#f8fafc] text-slate-900 font-sans antialiased selection:bg-sky-500 selection:text-white">
        {/* Left Sidebar (Desktop Fixed + Mobile Slide Drawer) */}
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Main Content Column */}
        <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
          {/* Top Header Navbar */}
          <TopNavbar setMobileOpen={setMobileOpen} />

          {/* Dynamic Page Content Area */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
            {children}
          </main>
        </div>
      </div>
    </TelemetryProvider>
  );
};
