"use client";

const SinglePostSkeleton = () => {
  return (
    <>
  <div className="bg-white dark:bg-dark-card-secondary hover:bg-wisp hover:dark:bg-dark-card-primary p-4 rounded-md shadow space-y-3 animate-pulse">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-3">
          <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full" />
          <div className="w-24 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
          <div className="w-20 h-3 bg-gray-300 dark:bg-gray-700 rounded" />
          <div className="w-36 h-3 bg-gray-300 dark:bg-gray-700 rounded" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-16 h-6 bg-gray-300 dark:bg-gray-700 rounded-full" />
          <div className="w-6 h-6 bg-gray-300 dark:bg-gray-700 rounded-full" />
        </div>
      </div>

      {/* Title */}
      <div className="w-3/4 h-5 bg-gray-300 dark:bg-gray-700 rounded" />

      {/* Text */}
      <div className="space-y-2">
        <div className="w-full h-4 bg-gray-300 dark:bg-gray-700 rounded" />
        <div className="w-5/6 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
      </div>

      {/* Image Placeholder */}
      <div className="w-full h-95 bg-gray-300 dark:bg-gray-700 rounded-2xl" />

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
        </div>
        <div className="flex gap-3 items-start lg:items-center">
          <div className="w-12 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
          <div className="w-12 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
          <div className="w-12 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
        </div>
      </div>
    </div>

     <div className="w-full mt-2 h-15 bg-gray-300 dark:bg-gray-700 rounded" />

      {/* Sort Dropdown */}
      <div className="w-32 h-8 mt-1 bg-gray-300 dark:bg-gray-700 rounded" />

      {/* Comment Threads */}
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="pl-4 border-l border-gray-300 dark:border-gray-700 space-y-3"
        >
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full" />
            <div className="w-24 h-3 bg-gray-300 dark:bg-gray-700 rounded" />
            <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
          <div className="space-y-2">
            <div className="w-full h-3 bg-gray-300 dark:bg-gray-700 rounded" />
            <div className="w-3/4 h-3 bg-gray-300 dark:bg-gray-700 rounded" />
          </div>
          <div className="flex space-x-3">
            <div className="w-12 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
            <div className="w-10 h-4 bg-gray-300 dark:bg-gray-700 rounded" />
          </div>
        </div>
      ))}
    </>
  );
};

export default SinglePostSkeleton;
