import { ArrowUp, Reply, Share2 } from "lucide-react";
import PlaceholderImage from "@/public/images/placeholder-post.png";
import Image from "next/image";
import Likes from "../common/Likes";
import CommentCount from "@/components/common/Comments";
import Share from "../common/Share";
import { useActivityComments, useActivitySavedComments } from "@/lib/queries/UserActivityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import CommentSkeleton from "../comments/CommentSkeleton";
import NoData from "./NoData";
import { timeAgo } from "@/lib/utils";
import Dot from "../icons/Dot";
import Link from "next/link";
import HRLine from "../common/HRLine";
import { userSavedCommentActivity } from "@/services/ActivityService";
import { useLocale, useTranslations } from "next-intl";

export default function SavedComments({profileComment}) {
  const t = useTranslations();
  const locale = useLocale();
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useActivitySavedComments();

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  // ✅ Check if there's at least one comment across all pages
  const hasComments = data?.pages?.some(
    (page) => page?.items?.items?.length > 0
  );

  return (
    <div className="mt-2 cursor-pointer">
      {isLoading ? (
        Array.from({ length: 3 }, (_, i) => <CommentSkeleton key={i} />)
      ) : hasComments ? (
        data.pages.map((page, i) =>
          page?.items?.items?.map((item, idx) => (
            <>
            <div
              key={`${i}-${idx}`}
              className="bg-white cursor-pointer hover:bg-wisp dark:bg-dark-card-secondary  dark:hover:bg-dark-card-primary hover:shadow-sm text-black w-full max-w-3xl px-6 py-4 hover:rounded-sm mb-2"
            >
              <div className="flex items-start space-x-4">
                {/* Avatar */}
                <Image
                  src={item?.community?.iconUrl}
                  alt="avatar"
                  className="w-10 h-10 rounded-full"
                  width={100}
                  height={100}
                />

                {/* Content */}
                <div className="flex flex-col justify-start w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <h5 className="font-semibold text-primary dark:text-white"> {item?.community?.name}</h5>
                    <Dot/> <p className="text-secondary  dark:text-white text-[15px] leading-snug">
                     <Link href={`/post/${item?.post?.id}`}> {item?.post?.title}</Link>
                    </p>
                  </div>

                  <div className="flex flex-col flex-wrap gap-2 mt-3 text-sm">
                    <p className="text-primary dark:text-white">{item?.comment?.username}</p>
                                        <span className="font-semibold bg-berry p-1 w-18 text-center text-white rounded-full">{t("Main.Saved")}</span>
                    <p className="text-semi-primary dark:text-white">"{item?.comment?.content}"</p>
                    <span className="ml-auto text-secondary dark:text-white text-xs">
                      {timeAgo(item?.comment?.createdAt,locale)}
                    </span>
                  </div>


                 {!profileComment && <div className="flex items-center space-x-5 mt-4">
                    <Likes likeCount={item?.post?.likeCount} dislikeCount={item?.post?.dislikeCount} />
                    <CommentCount commentCount={item?.post?.commentcount} />
                    <Share shareCount={item?.post?.shareCount} />
                  </div>}
                </div>
              </div>
               
            </div>
            </>
          ))

        )
      ) : (
        <NoData message="No Comments" />
      )}

      {hasNextPage && <div ref={loaderRef} className="h-4 mt-4" />}
      {isFetchingNextPage && <CommentSkeleton />}
    </div>
  );
}
