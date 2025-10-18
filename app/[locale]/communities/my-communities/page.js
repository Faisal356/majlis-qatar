"use client";

import { Suspense, useState, useMemo, useRef } from "react";
import SkeletonExploreSection from "@/components/skeletons/CommunitySkeletons/SkeletonExploreSection";
import ViewAllCommCard from "@/components/cards/ViewAllCommCard";
import Error from "@/components/common/Error";
import { useLocale, useTranslations } from "next-intl";
import { useAllMyCommunities } from "@/lib/queries/CommunityQueries"; // 👈 new infinite query
import { Search } from "lucide-react";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import Link from "next/link";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const MyCommunities = () => {
  const t = useTranslations();
  const [searchQuery, setSearchQuery] = useState("");
  const locale = useLocale();
  const {data:userData} = useAuthStore();

  // 🔹 Infinite query for my communities
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useAllMyCommunities(userData?.id);

  // 🔹 Hook for intersection observer
  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  // 🔹 Flatten all pages
  const allCommunities = data?.pages?.flatMap((page) => page.items) || [];

  // 🔹 Search filter
  const filteredCommunities = useMemo(() => {
    if (!searchQuery) return allCommunities;
    return allCommunities.filter((item) =>
      item?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allCommunities, searchQuery]);

  if (error) return <Error>{error.message}</Error>;

  return (
    <main className="w-full mt-2 pt-2 pb-6">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        <div className="flex flex-col w-full space-y-3">
          <div className="flex flex-col gap-3 items-start justify-start sm:flex-row sm:justify-between sm:items-center"><h1 className="text-xl text-black dark:text-white font-semibold px-2">
            {t("Main.MyCommunities")}
          </h1>
          <Link href={`/${locale}/communities/my-communities/pending-requests`} className="text-berry text-md">{t("Main.RequestedPendingCommunities")}</Link>
          </div>

          {/* 🔹 Search */}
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
          ) : filteredCommunities.length > 0 ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              role="list"
              aria-label="Communities list"
            >
              {filteredCommunities.map((item, index) => (
                <Suspense
                  key={item.id || index}
                  fallback={<SkeletonExploreSection count={1} />}
                >
                  <ViewAllCommCard data={item} mine={true} />
                </Suspense>
              ))}
            </div>
          ) : (
            <NoData message={t("PopUp.NoMyCommunities")}/>
          )}

          {/* 🔹 Loader for infinite scroll */}
          {hasNextPage && <div ref={loaderRef} className="h-10" />}
          {isFetchingNextPage && <SkeletonExploreSection count={6} />}
        </div>
      </div>
    </main>
  );
};

export default MyCommunities;
