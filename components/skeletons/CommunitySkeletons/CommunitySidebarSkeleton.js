import { memo } from "react";

const CommunitySidebarSkeleton = memo(() => {
  return (
    <aside
      className="hidden lg:block sticky top-20 w-72 max-h-[calc(100vh-5rem)] 
  overflow-y-auto bg-wisp dark:bg-dark-card-secondary space-y-4 py-4 rounded-lg scrollbar-hide"
    >
      {/* Community Header Skeleton */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="h-7 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="w-9 h-9 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
        </div>
        <div className="space-y-2 mb-3">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-1 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-1 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-1 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>

      {/* Created and Private Info Skeleton */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>

      {/* Add Community Guide Button Skeleton */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>

      {/* Insights Section Skeleton */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div className="flex gap-8">
          <div>
            <div className="h-8 w-12 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
            <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
          <div>
            <div className="h-8 w-12 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
            <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>

      {/* Moderators Section Skeleton */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
        
        {/* Message Mods Button Skeleton */}
        <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded-full mb-4"></div>

        {/* Invite Mod Skeleton */}
        <div className="w-full py-3 px-4 flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>

        {/* Moderator Skeleton */}
        <div className="flex items-center gap-3 py-3 px-4 mb-3">
          <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="h-4 w-36 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>

        {/* View All Moderators Skeleton */}
        <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>

      {/* Community Settings Skeleton */}
      <div className="p-4 animate-pulse">
        <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
        
        {/* Community Appearance Skeleton */}
        <div className="w-full py-3 px-4 flex items-center justify-between mb-3">
          <div className="h-4 w-36 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>

        {/* Edit Widgets Button Skeleton */}
        <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>
    </aside>
  );
});

CommunitySidebarSkeleton.displayName = "CommunitySidebarSkeleton";

export default CommunitySidebarSkeleton;