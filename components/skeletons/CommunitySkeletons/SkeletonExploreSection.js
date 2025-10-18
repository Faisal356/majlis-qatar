import { memo } from "react";
import SkeletonExploreCommCard from "./SkeletonExploreCommCard";
import SkeletonTabs from "./SkeletonTabs";

/**
 * @typedef {Object} SkeletonExploreSectionProps
 * @property {string} [title] - Section title
 * @property {number} [count=8] - Number of skeleton cards to show
 */

/**
 * Skeleton loading component for explore section
 * @param {SkeletonExploreSectionProps} props
 */
const SkeletonExploreSection = memo(({ title, count = 8 }) => {
  const showTabs = title === "Trending in Qatar";
  const sectionId = `skeleton-${title?.toLowerCase().replace(/\s+/g, '-') || 'section'}`;

  return (
    <section
      className="space-y-2 px-2"
      aria-label={`Loading ${title || 'communities'}`}
      id={sectionId}
    >
      {showTabs && <SkeletonTabs />}
      {title && (
        <h2
          className="text-xl text-black dark:text-white font-semibold"
          aria-hidden="true"
        >
          {title}
        </h2>
      )}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2"
        role="list"
        aria-label={`Loading ${title || 'communities'} list`}
      >
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonExploreCommCard
            key={i}
            aria-label={`Loading community ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
});

SkeletonExploreSection.displayName = 'SkeletonExploreSection';

export default SkeletonExploreSection;
