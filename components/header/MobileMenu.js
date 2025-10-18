"use client";
import { useEffect, useState } from "react";
import useGlobalStore from "@/store/useGlobalStore";

const MobileMenu = () => {
  const sidebar = useGlobalStore((state) => state.sidebar);
  const toggleSidebar = useGlobalStore((state) => state.toggleSidebar);

  return (
    <div
      className="flex items-center justify-self-end-safe"
      onClick={toggleSidebar}
    >
      <button
        type="button"
        className="relative inline-flex items-center cursor-pointer justify-center rounded-md p-2 text-gray-900 dark:text-white hover:bg-gray-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
        aria-controls="mobile-menu"
        aria-expanded={sidebar}
      >
        <span className="sr-only">Open main menu</span>
        {sidebar ? (
          // Close Icon
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          // Hamburger Icon
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        )}
      </button>
    </div>
  );
};

export default MobileMenu;
