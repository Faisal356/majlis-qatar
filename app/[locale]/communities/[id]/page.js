"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, memo } from "react";
import { useTranslations } from "next-intl";

import { useSingleCommunity } from "@/lib/queries/CommunityQueries";
import { viewCountCommunity } from "@/services/CommunityService";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

import CommunityHeader from "@/components/Coummunity/CommunityHeader";
import CommunitySidebar from "@/components/Coummunity/CommunitySidebar";
import PostCardSkeleton from "@/components/skeletons/PostSkeleton/PostCardSkeleton";
import Dropdown from "@/components/FormControls/Dropdown";
import Error from "@/components/common/Error";
import useAuthStore from "@/store/useAuthStore";
import { useTrendingPost } from "@/lib/queries/PostQueries";
import HomeSidebarSkeleton from "@/components/skeletons/PostSkeleton/HomeSidebarSleleton";
import MainCommunityCard from "@/components/cards/MainCommunityCard";

import { TrendingUp, Clock, ArrowDown, X } from "lucide-react";
import SharePost from "@/components/posts/SharePost";
import NoData from "@/components/profile/NoData";
import CommunitySidebarSkeleton from "@/components/skeletons/CommunitySkeletons/CommunitySidebarSkeleton";

// ✅ Build translated sort options dynamically
const getSortOptions = (t) => [
  { label: t("Main.Latest"), value: "Latest", icon: <Clock className="h-4 w-4" /> },
  { label: t("Main.Top"), value: "Top", icon: <TrendingUp className="h-4 w-4" /> },
  { label: t("Main.Bottom"), value: "Bottom", icon: <ArrowDown className="h-4 w-4" /> },
];

// ✅ Filter dropdowns
const FilterControls = memo(({ sort, setSort, t }) => {
  const sortOptions = getSortOptions(t);

  return (
    <div className="flex gap-4 mb-4">
      <Dropdown
        label={t("Main.SortBy")}
        options={sortOptions}
        value={sort}
        onChange={(val) => setSort(val)}
      />
    </div>
  );
});
FilterControls.displayName = "FilterControls";

// ✅ Posts list
const PostsList = memo(({ posts, community, isLoading, setShareModal,sort }) => {
  const t = useTranslations();
  if (isLoading) {
    return Array.from({ length: 3 }).map((_, i) => (
      <div className="space-y-4">
        <PostCardSkeleton type="text" />
        <PostCardSkeleton type="image" />
        <PostCardSkeleton type="shared" />
      </div>
    ));
  }

  return posts?.length > 0 ? (
    posts.map((post) => (
      <div key={post._id} className="py-2">
        <MainCommunityCard
          item={{ ...community, post: { ...post } }}
          setShareModal={setShareModal}
          sort={sort}
          saveHide={false}
        />
      </div>
    ))
  ) : (
    <NoData message={t("PopUp.NoPostWithCommunity")} />
  )
})

PostsList.displayName = "PostsList";

// ✅ Main component
export default function CommunityPage() {
  const { id } = useParams();
  const t = useTranslations();
  const userId = useAuthStore((state) => state.data?.id);
  const [sort, setSort] = useState("");
  const [shareModal, setShareModal] = useState(false);

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useSingleCommunity(id, sort);

  const { data: trending, isLoading: isTrendingLoading } = useTrendingPost(id);

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  const community = data?.pages?.[0]?.community;
  const allPosts = data?.pages?.flatMap((page) => page?.posts || []) ?? [];

  useEffect(() => {
    viewCountCommunity(id).catch(() => { });
  }, [id]);

  if (error) return <Error>{error.message}</Error>;

  const sortOptions = getSortOptions(t);

  return (
    <div className="w-full">
      <div className="max-w-[992px] lg:mx-auto">
        {/* Header */}
        <div className="flex flex-col w-full space-y-6">
          <CommunityHeader community={community} />
        </div>

        {/* Main content with sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
          {/* Main post list area */}
          <div className="flex flex-col w-full ml-0 lg:ml-3">
            <FilterControls sort={sort} setSort={setSort} t={t} />

            {/* Show chip only if not "Latest" */}
            {sort && (
              <div className="flex items-center gap-2 mb-4">
                <span className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-dark-active-primary text-gray-800 dark:text-white rounded-full text-sm">
                  {sortOptions.find((opt) => opt.value === sort)?.icon}
                  {sortOptions.find((opt) => opt.value === sort)?.label}
                  <X
                    className="h-4 w-4 cursor-pointer text-gray-500 dark:text-white hover:text-gray-700"
                    onClick={() => setSort("")}
                  />
                </span>
              </div>
            )}

            <PostsList
              posts={allPosts}
              community={community}
              isLoading={isLoading}
              setShareModal={setShareModal}
              sort={sort}
            />
            {hasNextPage && <div ref={loaderRef} className="h-4" />}
            {isFetchingNextPage && <PostCardSkeleton type="text" />}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-[100%] hidden lg:block">
            <div className="sticky top-12 max-h-[calc(100vh-48px)] overflow-y-auto scrollbar-hide pr-2">
              {isTrendingLoading || isLoading ? (
                <CommunitySidebarSkeleton />
              ) : (
                <CommunitySidebar
                  trending={trending}
                  community={community}
                  translations={t}
                  id={id}
                />
              )}
            </div>
          </aside>
        </div>
      </div>
      {shareModal && <SharePost show={() => setShareModal(true)} onClose={() => setShareModal(false)} />}
    </div>
  );
}
