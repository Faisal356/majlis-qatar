"use client";

import HRLine from "@/components/common/HRLine";
import PostCard from "@/components/cards/PostCard";
import Dropdown from "@/components/FormControls/Dropdown";
import {
  useMainCommunities,
  useTrendingCommunities,
} from "@/lib/queries/CommunityQueries";
import PostCardSkeleton from "@/components/skeletons/PostSkeleton/PostCardSkeleton";
import useAuthStore from "@/store/useAuthStore";
import Image from "next/image";
import Link from "next/link";
import { getImageSrc } from "@/lib/utils";
import { useTranslations } from "next-intl";
import NoData from "@/components/profile/NoData";
import Error from "@/components/common/Error";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useState } from "react";
import SharePost from "@/components/posts/SharePost";
import MainCommunityCard from "@/components/cards/MainCommunityCard";

// ✅ New Skeleton Component for Communities
function CommunityCardSkeleton() {
  return (
    <div className="relative rounded-2xl overflow-hidden flex-shrink-0 w-[240px] sm:w-[280px] md:w-[320px] animate-pulse">
      <div className="w-full h-[140px] sm:h-[170px] md:h-[200px] bg-gray-300" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40" />
      <div className="absolute bottom-2 left-0 right-0 p-3 z-10 space-y-2">
        <div className="h-4 bg-gray-400 rounded w-3/4" />
        <div className="h-3 bg-gray-400 rounded w-full" />
      </div>
    </div>
  );
}

export default function NewsPage() {
  const [shareModal, setShareModal] = useState(false);

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useMainCommunities("popular");

  const communities = data?.pages[0]?.items?.data?.communities || [];

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  if (error) {
    return <Error>{error?.response?.data?.message}</Error>;
  }

  const t = useTranslations();

  return (
    <div className="w-full mt-4">
      <div className="max-w-5xl mx-auto">
        {/* Main Content */}
        <div className="flex flex-col space-y-6">
          {/* Top Stories Section */}
          <div>
            <h2 className="font-bold text-lg sm:text-xl mb-4">
              {t("Main.PopularStories")}
            </h2>
            <div className="overflow-x-auto scrollbar-hide">
              <div className="flex gap-4">
                {isLoading
                  ? Array.from({ length: 3 }).map((_, idx) => (
                      <CommunityCardSkeleton key={idx} />
                    ))
                  : communities.map((item, index) => (
                      <Link
                        key={index}
                        href={`/communities/${item?.id || ""}`}
                        className="relative rounded-2xl overflow-hidden flex-shrink-0 w-[240px] sm:w-[280px] md:w-[320px]"
                      >
                        <Image
                          width={320}
                          height={180}
                          src={getImageSrc(item)}
                          alt="News"
                          className="w-full h-[140px] sm:h-[170px] md:h-[200px] object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40" />
                        <div className="absolute bottom-2 left-0 right-0 p-3 z-10 space-y-1">
                          <h3 className="text-white text-sm font-semibold truncate">
                            {item?.name || "Community Name"}
                          </h3>
                          {/* <p className="text-white text-xs line-clamp-2">
                            {item?.description || "Community description"}
                          </p> */}
                        </div>
                      </Link>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <HRLine height="h-[2px]" my="my-4" />

      <div className="max-w-3xl mx-auto">
        {/* Post Feed */}
        <div className="space-y-6">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))
          ) : data?.pages?.some(
              (page) => page?.items?.data?.communities?.length > 0
            ) ? (
            data?.pages?.flatMap((page) =>
              page?.items?.data?.communities?.map((item, idx) => (
                <div key={idx} className="my-3">
                  <MainCommunityCard
                    item={item}
                    setShareModal={setShareModal}
                    saveHide={false}
                  />
                </div>
              ))
            )
          ) : (
            <NoData
              title={t("PopUp.NoPostsWithCommunities")}
              message={t("Main.NoPostTitle")}
              noProifle={true}
            />
          )}
          {hasNextPage && <div ref={loaderRef} className="h-4" />}
          {isFetchingNextPage && <PostCardSkeleton />}
        </div>
      </div>

      {shareModal && (
        <SharePost
          show={() => setShareModal(true)}
          onClose={() => setShareModal(false)}
        />
      )}
    </div>
  );
}
