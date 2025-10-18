import React from "react";
import MainCommunityCard from "../cards/MainCommunityCard";
import NoData from "./NoData";
import { useActivityVoted } from "@/lib/queries/UserActivityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import PostCardSkeleton from "../skeletons/PostSkeleton/PostCardSkeleton";
import HRLine from "../common/HRLine";
import PostCard from "../cards/PostCard";
import { tuple } from "zod";

const Voted = () => {
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useActivityVoted();

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  console.log(data);

  // ✅ Proper check for presence of voted posts
  const hasVotedPosts = data?.pages?.some(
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
      ) : hasVotedPosts ? (
        data.pages.map((page, i) =>
          page.items.items.map((item, idx) => (
            <div key={idx} className="my-3">
              <MainCommunityCard
                item={{ ...item?.community, post: { ...item?.post } }}
                profileShare={true}
                saveHide={false}
              />
            </div>
          ))
        )
      ) : (
        <NoData message="No Voted Posts" />
      )}

      {hasNextPage && <div ref={loaderRef} className="h-4" />}
      {isFetchingNextPage && <PostCardSkeleton />}
    </div>
  );
};

export default Voted;
