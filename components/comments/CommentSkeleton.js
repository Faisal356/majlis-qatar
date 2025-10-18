"use client";

const CommentSkeleton = () => {
  return (
    <div className="pl-4 py-2 border-l border-harp space-y-3 animate-pulse">
      {/* Header: avatar + username + badge + info */}
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-400 rounded-full" />
        <div className="w-20 h-3 bg-gray-300 dark:bg-gray-400 rounded" />
        <div className="w-16 h-2.5 bg-gray-200 dark:bg-gray-400 rounded" />
        <div className="w-28 h-2.5 bg-gray-200 dark:bg-gray-400 rounded" />
      </div>

      {/* Comment content */}
      <div className="space-y-2 py-3">
        <div className="w-full h-3 bg-gray-300 dark:bg-gray-400 rounded" />
        <div className="w-3/4 h-3 bg-gray-300 dark:bg-gray-400 rounded" />
      </div>

      {/* Like / Reply buttons */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-4 bg-gray-300 dark:bg-gray-400 rounded" />
        <div className="w-12 h-4 bg-gray-300 dark:bg-gray-400 rounded" />
      </div>
    </div>
  );
};

export default CommentSkeleton;
