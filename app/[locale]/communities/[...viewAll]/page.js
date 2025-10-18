"use client";

import { Suspense, useState, useMemo } from "react";
import SkeletonExploreSection from "@/components/skeletons/CommunitySkeletons/SkeletonExploreSection";
import ViewAllCommCard from "@/components/cards/ViewAllCommCard";
import Error from "@/components/common/Error";
import { useViewAllCommunities } from "@/lib/queries/CommunityQueries";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useParams, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const ViewAllCommunitiesPage = () => {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const { viewAll } = useParams();
  const params = viewAll?.[1]; // safe access
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("categoryId");  

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = categoryId
     ? useViewAllCommunities(params, categoryId)
     : useViewAllCommunities(params);

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  // 🔹 search state
  const [searchQuery, setSearchQuery] = useState("");

  // 🔹 flatten all items into one array
  const allItems = useMemo(
    () => data?.pages.flatMap((page) => page.items) || [],
    [data]
  );

  // 🔹 filter items by search
  const filteredItems = useMemo(() => {
    if (!searchQuery) return allItems;
    return allItems.filter((item) =>
      item?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allItems, searchQuery]);

  if (error) return <Error>{error.message}</Error>;

  return (
    <main className="w-full mt-2 pt-2 pb-6">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-3">
          <h1 className="text-xl text-black dark:text-white font-semibold px-2">
            {t("Main.AllCommunities")}
          </h1>

          {/* 🔹 Search Input */}
          <div className="relative px-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Main.SearchCommunities")}
              className="w-full px-4 py-2 rounded-full border border-gray-300 dark:border-dark-secondary dark:bg-dark-secondary dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8A1538]"
            />
            <Search
              className="absolute ltr:right-6 rtl:left-6 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
          </div>

          {isLoading ? (
            <SkeletonExploreSection count={20} />
          ) : filteredItems.length > 0 ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              role="list"
              aria-label="Communities list"
            >
              {filteredItems.map((item, index) => (
                <Suspense
                  key={item.id || index}
                  fallback={<SkeletonExploreSection count={1} />}
                >
                  <ViewAllCommCard data={item} />
                </Suspense>
              ))}
            </div>
          ) : (
              <NoData message={t("PopUp.NoTopicCommunities")}/>
          )}

          {/* Infinite scroll only when no search query */}
          {!searchQuery && hasNextPage && <div ref={loaderRef} className="h-4" />}
          {!searchQuery && isFetchingNextPage && (
            <SkeletonExploreSection count={6} />
          )}
        </div>
      </div>
    </main>
  );
};

export default ViewAllCommunitiesPage;
