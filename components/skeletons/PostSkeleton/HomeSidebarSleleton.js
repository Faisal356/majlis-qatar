"use client";

import { motion } from "framer-motion";

const SkeletonBox = ({ className }) => (
  <div
    className={`animate-pulse bg-gray-300 dark:bg-gray-700 rounded ${className}`}
  />
);

const HomeSidebarSleleton = () => {
  return (
    <div className="space-y-6">
      {/* 🔹 Trending Communities Skeleton */}
      <div className="bg-wisp dark:bg-dark-card-secondary space-y-6 rounded-sm border px-3 py-7 border-mercury dark:border-dark-active-secondary">
        <div className="text-berry dark:text-white text-base">
          {/* Title placeholder */}
          <SkeletonBox className="h-4 w-40" />
        </div>

        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 border border-mercury dark:border-dark-active-primary rounded-md"
            >
              <SkeletonBox className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <SkeletonBox className="h-4 w-3/4" />
                <SkeletonBox className="h-3 w-1/2" />
              </div>
              <SkeletonBox className="h-7 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* 🔹 Recent Posts Skeleton */}
      <div className="bg-wisp dark:bg-dark-card-secondary rounded-sm px-5 pt-6 pb-10 border border-mercury dark:border-dark-active-primary overflow-y-auto scrollbar-hide h-[500px]">
        <div className="flex text-base font-semibold justify-between items-center pb-4">
          <SkeletonBox className="h-5 w-32" />
          <SkeletonBox className="h-5 w-16" />
        </div>

        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div className="flex flex-col w-full space-y-4 mt-2 animate-pulse">
            {/* --- Heading Skeleton --- */}
            <div className="h-5 w-1/4 bg-gray-300 dark:bg-gray-700 rounded-md" />

            {/* --- Top Row --- */}
            <div className="flex justify-between items-center gap-4 w-full">
              {/* Left Content */}
              <div className="flex flex-col space-y-2 flex-1">
                {/* Username + Time */}
                <div className="flex items-center gap-2">
                  {/* Avatar */}
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full shrink-0" />
                  {/* Username */}
                  <div className="w-20 h-3 bg-gray-300 dark:bg-gray-700 rounded-md" />
                  {/* Time */}
                  <div className="w-10 h-2 bg-gray-300 dark:bg-gray-700 rounded-md ml-2" />
                </div>

                {/* Title */}
                <div className="w-3/4 h-3 bg-gray-300 dark:bg-gray-700 rounded-md" />
                <div className="w-1/2 h-3 bg-gray-300 dark:bg-gray-700 rounded-md" />

                {/* Stats Row */}
                <div className="flex px-1 gap-6 pt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-2 bg-gray-300 dark:bg-gray-700 rounded-md" />
                    <div className="w-10 h-2 bg-gray-300 dark:bg-gray-700 rounded-md" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-2 bg-gray-300 dark:bg-gray-700 rounded-md" />
                    <div className="w-10 h-2 bg-gray-300 dark:bg-gray-700 rounded-md" />
                  </div>
                </div>
              </div>

              {/* Right Media Skeleton */}
              <div className="w-[93px] h-[93px] bg-gray-300 dark:bg-gray-700 rounded-lg shrink-0" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomeSidebarSleleton;
