const SkeletonExploreCommCard = () => {
  return (
    <div className="animate-pulse my-1 bg-white dark:bg-dark-card-secondary rounded-xl shadow p-4 space-y-1">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 bg-gray-300 dark:bg-gray-700 rounded-full" />
        <div className="h-4 w-2/4 bg-gray-300 dark:bg-gray-700 rounded" />
        <div className="h-8 w-16 justify-self-end ml-10 bg-gray-300 dark:bg-gray-700  rounded-full" />
      </div>
      <div className="h-3 w-full bg-gray-300 dark:bg-gray-700 rounded" />
      <div className="h-3 w-5/6 bg-gray-300 dark:bg-gray-700 rounded" />
    </div>
  );
};

export default SkeletonExploreCommCard;
