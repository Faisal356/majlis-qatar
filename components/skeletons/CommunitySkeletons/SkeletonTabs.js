const categories = [
  "All",
  "Internet Culture",
  "Games",
  "Movies & TV",
  "Politics",
  "Q&As & Stories",
  "Education",
  "Technology",
  "History",
];

const SkeletonTabs = () => {
  return (
    <div className="w-full overflow-x-auto scrollbar-hide px-2">
      <div className="flex gap-2 min-w-fit py-2">
        {categories.map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse h-8 w-28 bg-gray-300 dark:bg-gray-700 rounded-full"
          />
        ))}
      </div>
    </div>
  );
};

export default SkeletonTabs;
