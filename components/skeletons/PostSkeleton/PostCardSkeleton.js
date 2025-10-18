"use client";

import { motion } from "framer-motion";

const SkeletonPulse = "animate-pulse bg-gray-300 dark:bg-gray-700 rounded-md";

const SkeletonActions = () => (
  <div className="flex justify-between mt-4">
    {[...Array(4)].map((_, i) => (
      <div key={i} className={`h-4 w-10 ${SkeletonPulse}`}></div>
    ))}
  </div>
);

const UserInfoSkeleton = ({ small = false }) => (
  <div className="flex items-center gap-3 mb-3">
    <div
      className={`${small ? "w-7 h-7" : "w-9 h-9"} rounded-full ${SkeletonPulse}`}
    ></div>
    <div className="flex flex-col gap-1">
      <div className={`h-3 w-24 ${SkeletonPulse}`}></div>
      <div className={`h-2 w-16 ${SkeletonPulse}`}></div>
    </div>
  </div>
);

const PostCardSkeleton = ({ type = "text" }) => {
  return (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
      className="rounded-sm shadow-sm px-4 pt-4 pb-3 bg-white dark:bg-dark-card-secondary"
    >
      {/* Type: Shared Post */}
      {type === "shared" && (
        <>
          {/* Sharer Info */}
          <UserInfoSkeleton small />

          {/* Sharer Comment */}
          <div className="flex flex-col gap-2 mb-3">
            <div className={`h-3 w-5/6 ${SkeletonPulse}`}></div>
            <div className={`h-3 w-3/4 ${SkeletonPulse}`}></div>
          </div>

          {/* Shared Post Container */}
          <div className="border border-gray-200 dark:border-gray-700 p-3 rounded-lg">
            <UserInfoSkeleton />
            <div className={`h-4 w-2/3 mb-2 ${SkeletonPulse}`}></div>
            <div className={`w-full h-[180px] rounded-lg ${SkeletonPulse}`}></div>
          </div>

          <SkeletonActions />
        </>
      )}

      {/* Type: Image Post */}
      {type === "image" && (
        <>
          <UserInfoSkeleton />
          <div className={`h-4 w-2/3 mb-3 ${SkeletonPulse}`}></div>
          <div className={`w-full h-[250px] sm:h-120 rounded-2xl ${SkeletonPulse}`}></div>
          <SkeletonActions />
        </>
      )}

      {/* Type: Text Post */}
      {type === "text" && (
        <>
          <UserInfoSkeleton />
          <div className={`h-4 w-2/3 mb-2 ${SkeletonPulse}`}></div>
          <div className="flex flex-col gap-2 mb-3">
            <div className={`h-3 w-full ${SkeletonPulse}`}></div>
            <div className={`h-3 w-5/6 ${SkeletonPulse}`}></div>
          </div>
          <SkeletonActions />
        </>
      )}
    </motion.div>
  );
};

export default PostCardSkeleton;
