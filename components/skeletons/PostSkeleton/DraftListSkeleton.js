import { memo } from "react";

/**
 * @typedef {Object} DraftListSkeletonProps
 * @property {number} [count=2] - Number of skeleton items to show
 */

/**
 * Skeleton loading component for draft list
 * @param {DraftListSkeletonProps} props
 */
const DraftListSkeleton = memo(({ count = 4 }) => {
  return (
    <div
      className="space-y-4 rtl:pl-6 ltr:pr-6 rtl:pr-2 ltr:pl-2 py-6"
      role="status"
      aria-label="Loading drafts"
    >
      <div className="w-full lg:max-w-7xl flex flex-col space-y-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="space-y-4 animate-pulse" role="presentation">
            <div className="flex justify-between items-start">
              <div
                className="h-4 w-32 bg-gray-200 dark:bg-gray-400 rounded"
                role="presentation"
              />
              <div className="text-xs text-right space-y-1" role="presentation">
                <div
                  className="h-3 w-12 bg-gray-200 dark:bg-gray-400 rounded"
                  role="presentation"
                />
                <div
                  className="h-2.5 w-28 bg-gray-200 dark:bg-gray-400 rounded"
                  role="presentation"
                />
              </div>
            </div>

            <div
              className="h-4 w-3/4 bg-gray-200 dark:bg-gray-400 rounded"
              role="presentation"
            />

            <div
              className="flex flex-col lg:flex-row gap-4 justify-between items-center"
              role="presentation"
            >
              <div
                className="h-9 w-32 bg-gray-200 dark:bg-gray-400 rounded"
                role="presentation"
              />
              <div
                className="h-9 w-32 bg-gray-200 dark:bg-gray-400 rounded"
                role="presentation"
              />
            </div>

            <div
              className="h-[2px] bg-gray-200 dark:bg-gray-400 w-full"
              role="presentation"
            />
          </div>
        ))}
      </div>
    </div>
  );
});

DraftListSkeleton.displayName = "DraftListSkeleton";

export default DraftListSkeleton;
