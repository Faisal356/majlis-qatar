"use client";

import React from "react";

export default function ProfileDropdownSkeleton() {
  return (
    <div className="w-full max-w-sm lg:max-w-md mx-auto lg:mx-0 bg-white dark:bg-dark-card-secondary shadow-md dark:shadow-none border border-[#f5f4f2] dark:border-dark-active-primary rounded-2xl lg:rounded-lg overflow-hidden animate-pulse">
      {/* Cover Image */}
      <div className="relative h-28 sm:h-24 bg-gray-300 dark:bg-gray-700">
        <div className="absolute z-10 right-3 bottom-3 w-7 h-7 rounded-full bg-gray-400 dark:bg-gray-600" />
      </div>

      {/* User info & Share */}
      <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-gray-300 dark:bg-gray-700 rounded-md" />
          <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded-md" />
        </div>
        <div className="h-6 w-16 bg-gray-300 dark:bg-gray-700 rounded-full" />
      </div>

      {/* Stats */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="w-6 h-3 bg-gray-300 dark:bg-gray-700 rounded-md" />
            <div className="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded-full" />
          </div>
        ))}
      </div>

      {/* Horizontal Line */}
      <div className="h-[2px] bg-gray-200 dark:bg-gray-700 my-2" />

      {/* Settings Section */}
      <div className="p-4 space-y-3">
        <div className="w-full h-8 bg-gray-300 dark:bg-gray-700 rounded-lg" />
        <div className="space-y-3 mt-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/2 bg-gray-300 dark:bg-gray-700 rounded-md" />
                  <div className="h-2 w-1/3 bg-gray-300 dark:bg-gray-700 rounded-md" />
                </div>
              </div>
              <div className="h-6 w-20 bg-gray-300 dark:bg-gray-700 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Line */}
      <div className="h-[2px] bg-gray-200 dark:bg-gray-700 my-2" />

      {/* Links Section */}
      <div className="p-4 space-y-3">
        <div className="w-full h-8 bg-gray-300 dark:bg-gray-700 rounded-lg" />
        <div className="space-y-2 mt-2">
          <div className="h-8 w-full bg-gray-300 dark:bg-gray-700 rounded-full" />
          <div className="h-8 w-full bg-gray-300 dark:bg-gray-700 rounded-full" />
        </div>
      </div>

      {/* Horizontal Line */}
      <div className="h-[2px] bg-gray-200 dark:bg-gray-700 my-2" />

      {/* Moderator Section */}
      <div className="p-4 space-y-3">
        <div className="w-full h-8 bg-gray-300 dark:bg-gray-700 rounded-lg" />
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full" />
            <div className="space-y-2">
              <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded-md" />
              <div className="h-2 w-10 bg-gray-300 dark:bg-gray-700 rounded-md" />
            </div>
          </div>
          <div className="h-6 w-16 bg-gray-300 dark:bg-gray-700 rounded-full" />
        </div>
      </div>

      {/* Horizontal Line */}
      <div className="h-[2px] bg-gray-200 dark:bg-gray-700 my-2" />

      {/* Feeds Section */}
      <div className="p-4 space-y-3">
        <div className="w-full h-8 bg-gray-300 dark:bg-gray-700 rounded-lg" />
        <div className="flex items-center gap-3 mt-2">
          <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full" />
          <div className="space-y-2">
            <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded-md" />
            <div className="h-2 w-16 bg-gray-300 dark:bg-gray-700 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
