import React from "react";
import NoData from "./NoData";
import { useHistories } from "@/lib/queries/UserActivityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import PostCardSkeleton from "../skeletons/PostSkeleton/PostCardSkeleton";
import HRLine from "../common/HRLine";
import PostCard from "../cards/PostCard";
import CommentSkeleton from "../comments/CommentSkeleton";
import { Dot } from "lucide-react";
import Likes from "../common/Likes";
import Share from "../common/Share";
import Link from "next/link";
import CommentCount from "@/components/common/Comments";
import { timeAgo } from "@/lib/utils";
import MainCommunityCard from "../cards/MainCommunityCard";
import { useLocale } from "next-intl";

const History = ({ profileComment }) => {
  const locale = useLocale();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useHistories();

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  // Combine and sort all history items
  const mergedHistory =
    data?.pages
      ?.flatMap((page) => {
        const posts = (page?.posts || []).map((item) => ({
          ...item,
          type: "post",
          createdAt: item?.createdAt,
        }));

        const comments = (page?.comments || []).map((item) => ({
          ...item,
          type: "comment",
          createdAt: item?.comment?.createdAt,
        }));

        const votes = (page?.votes || []).map((item) => ({
          ...item,
          type: "vote",
          createdAt: item?.createdAt,
        }));

        return [...posts, ...comments, ...votes];
      })
      ?.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) || [];

  const hasContent = mergedHistory.length > 0;

  return (
    <div className="space-y-1">
      {isLoading ? (
        <div className="space-y-4">
          <PostCardSkeleton type="text" />
          <PostCardSkeleton type="image" />
          <PostCardSkeleton type="shared" />
        </div>
      ) : hasContent ? (
        mergedHistory.map((item, index) => (
          <div key={index} className="my-3">
            {item.type === "post" && (
              <MainCommunityCard
                item={{ ...item?.community, post: { ...item } }}
                profileShare={true}
                saveHide={true}
              />
            )}

            {item.type === "comment" && (
              <div className="bg-white cursor-pointer hover:bg-wisp dark:bg-dark-card-secondary dark:hover:bg-dark-card-primary hover:shadow-sm text-black w-full max-w-3xl px-6 py-4 hover:rounded-sm mb-2">
                <div className="flex items-start space-x-4">
                  <img
                    src={item?.community?.iconUrl}
                    alt="avatar"
                    className="w-10 h-10 rounded-full"
                    width={100}
                    height={100}
                  />

                  <div className="flex flex-col justify-start w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <h5 className="font-semibold text-black dark:text-white">
                        {item?.community?.name}
                      </h5>
                      <Dot />
                      <p className="text-gray-600 dark:text-white text-[15px] leading-snug">
                        <Link href={`/post/${item?.post?.id}`}>
                          {item?.post?.title}
                        </Link>
                      </p>
                    </div>

                    <div className="flex flex-col flex-wrap gap-2 mt-3 text-sm">
                      <p className="text-primary dark:text-white">
                        {item?.comment?.username}
                      </p>
                      <p className="text-semi-primary dark:text-white">
                        "{item?.comment?.content}"
                      </p>
                      <span className="ml-auto text-secondary dark:text-white text-xs">
                        {timeAgo(item?.comment?.createdAt, locale)}
                      </span>
                    </div>

                    {!profileComment && (
                      <div className="flex items-center space-x-5 mt-4">
                        <Likes
                          likeCount={item?.post?.likeCount}
                          dislikeCount={item?.post?.dislikeCount}
                        />
                        <CommentCount commentCount={item?.post?.commentcount} />
                        <Share shareCount={item?.post?.shareCount} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {item.type === "vote" && (
              <div className="my-3">
                <MainCommunityCard
                  item={{ ...item?.community, post: { ...item?.post } }}
                  profileShare={true}
                  saveHide={false}
                />
              </div>
            )}
          </div>
        ))
      ) : (
        <NoData message="No Activity Yet" />
      )}

      {hasNextPage && <div ref={loaderRef} className="h-4" />}
      {isFetchingNextPage && <PostCardSkeleton />}
    </div>
  );
};

export default History;
