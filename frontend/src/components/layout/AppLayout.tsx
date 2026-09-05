import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { motion } from "framer-motion";
import { pageVariants } from "@/lib/motion";

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <motion.main
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex-1 px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8 max-w-[1600px] w-full mx-auto"
        >
          <Outlet />
        </motion.main>
      </div>
      <MobileNav />
      <CommandPalette />
    </div>
  );
}
