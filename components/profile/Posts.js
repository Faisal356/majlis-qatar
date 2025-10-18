import React from "react";
import NoData from "./NoData";
import { useActivityPosts } from "@/lib/queries/UserActivityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import PostCardSkeleton from "../skeletons/PostSkeleton/PostCardSkeleton";
import HRLine from "../common/HRLine";
import PostCard from "../cards/PostCard";
import MainCommunityCard from "../cards/MainCommunityCard";

const Posts = () => {
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useActivityPosts();

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  const hasPosts = data?.pages?.some((page) => page?.items?.items?.length > 0);

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="space-y-4">
          <PostCardSkeleton type="text" />
          <PostCardSkeleton type="image" />
          <PostCardSkeleton type="shared" />
        </div>
      ) : hasPosts ? (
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
        <NoData message="No Posts" />
      )}

      {hasNextPage && <div ref={loaderRef} className="h-4" />}
      {isFetchingNextPage && <PostCardSkeleton />}
    </div>
  );
};

export default Posts;
