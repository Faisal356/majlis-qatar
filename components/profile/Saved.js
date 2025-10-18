import React from "react";
import MainCommunityCard from "../cards/MainCommunityCard";
import NoData from "./NoData";
import {
  useActivityPostSaved,
  useActivitySaved,
} from "@/lib/queries/UserActivityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import PostCardSkeleton from "../skeletons/PostSkeleton/PostCardSkeleton";
import HRLine from "../common/HRLine";
import PostCard from "../cards/PostCard";

const Saved = () => {
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useActivityPostSaved();

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  // ✅ This checks if any saved posts exist in any page
  const hasSavedPosts = data?.pages?.some(
    (page) => page?.items?.items?.length > 0
  );

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="space-y-4">
          <PostCardSkeleton type="text" />
          <PostCardSkeleton type="image" />
          <PostCardSkeleton type="shared" />
        </div>
      ) : hasSavedPosts ? (
        data.pages.map((page, i) =>
          page.items.items.map((item, idx) => (
            <div key={idx} className="my-3">
              <MainCommunityCard
                item={{ ...item?.community, post: { ...item } }}
                profileShare={true}
                saveHide={false}
              />
            </div>
          ))
        )
      ) : (
        <NoData message="No Saved Posts" />
      )}

      {hasNextPage && <div ref={loaderRef} className="h-4" />}
      {isFetchingNextPage && <PostCardSkeleton />}
    </div>
  );
};

export default Saved;
