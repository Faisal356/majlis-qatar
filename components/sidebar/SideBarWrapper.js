"use client";

import { useEffect } from "react";
import SideBar from "@/components/sidebar";
import Image from "next/image";
import useGlobalStore from "@/store/useGlobalStore";

export default function SideBarWrapper({ children }) {
  const sidebar = useGlobalStore((state) => state.sidebar);
  const toggleSidebar = useGlobalStore((state) => state.toggleSidebar);
  const setSidebar = useGlobalStore((state) => state.setSidebar); // Ensure this is defined in the store

  // Handle sidebar visibility on window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebar(true); // Show sidebar on large screens
      } else {
        setSidebar(false); // Hide sidebar on small screens
      }
    };

    handleResize(); // Set initial state
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, [setSidebar]);

  return (
    <>
      {/* Sidebar */}
      <div
        className={`
    fixed sidebar-top w-[275px] lg:w-[19.5%] ltr:left-0 rtl:right-0 z-[999999] overflow-y-auto
    bg-white dark:bg-dark-primary transition-transform duration-300 ease-in-out
    scrollbar-hide rtl:scrollbar-show rtl:pr-0 rtl:pl-2 ltr:pr-2
    ${sidebar ? "ltr:translate-x-0 rtl:translate-x-0 top-18" : "ltr:-translate-x-full rtl:translate-x-full top-18"}
  `}
        dir="auto"
      >
        <SideBar />
      </div>

      {/* Collapse/Expand Button (Desktop Only) */}
      <button
        onClick={toggleSidebar}
        className={`
          hidden xl:flex items-center justify-center fixed z-[999999] cursor-pointer
          bg-white dark:bg-black shadow-sm border border-[#D9D9D9] dark:border-gray-600
          w-8 h-8 rounded-full transition-transform duration-300 top-24
          ${sidebar ? "lg:rtl:right-[18.2%] lg:ltr:left-[18.2%]" : "ltr:left-2 rtl:right-2"}
        `}
      >
        <Image
          src="/images/collapseBtn.svg"
          alt="Toggle Sidebar"
          width={10}
          height={10}
          style={{height:'auto'}}
          className={`transition-transform duration-300 dark:invert brightness-0 ${
            sidebar ? "rotate-0" : "rotate-180"
          }`}
        />
      </button>
    </>
  );
}
