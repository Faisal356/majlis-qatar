"use client";
import { useState } from "react";
import useGlobalStore from "@/store/useGlobalStore";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useGlobalSearch } from "@/lib/queries/CommunityQueries";
import { useTranslations } from "next-intl";
import Communities from "./Communities";
import CommentThread from "../comments/CommentThread";
import Posts from "./Posts";

const PostSkeleton = () => (
  <div className="space-y-4">
    <div
      className="flex justify-between items-start p-4 animate-pulse hover:bg-wisp dark:bg-dark-card-secondary hover:dark:bg-dark-card-primary rounded-md"
    >
      {/* Left Section */}
      <div className="flex-1 pr-10 space-y-3">
        {/* Title */}
        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4" />
        {/* Text */}
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-full" />
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-5/6" />
        {/* Stats */}
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/3 mt-2" />
      </div>

      {/* Right Section — image/video previewing */}
      <div className="w-[93px] h-[93px] rounded-lg bg-gray-300 dark:bg-gray-700 shrink-0" />
    </div>
  </div>
);

const CommunitySkeleton = () => (
  <div className="space-y-3">
    <div className="flex items-center justify-between rounded-lg p-2 animate-pulse hover:bg-wisp dark:hover:bg-dark-card-primary dark:bg-dark-card-secondary transition">
      {/* Left section — image + name + members */}
      <div className="flex items-center space-x-3">
        {/* Circle image placeholder */}
        <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-700" />

        {/* Text block */}
        <div className="space-y-1">
          {/* Community name */}
          <div className="h-3.5 w-28 bg-gray-300 dark:bg-gray-600 rounded" />
          {/* Members count */}
          <div className="h-2.5 w-16 bg-gray-300 dark:bg-gray-600 rounded" />
        </div>
      </div>

      {/* Right section — optional badge placeholder */}
      <div className="h-5 w-8 bg-gray-300 dark:bg-gray-600 rounded-full" />
    </div>
  </div>
);

const CommentSkeleton = () => (
  <div className="flex items-start gap-3 p-2 rounded-md animate-pulse hover:bg-wisp dark:hover:bg-dark-card-secondary">
    <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-700" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-1/3 bg-gray-300 dark:bg-gray-700 rounded" />
      <div className="h-3 w-2/3 bg-gray-300 dark:bg-gray-700 rounded" />
      <div className="h-3 w-5/6 bg-gray-300 dark:bg-gray-700 rounded" />
    </div>
  </div>
);

const Tabs = () => {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useState(t("Main.Posts"));
  const { searchData: query } = useGlobalStore();

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useGlobalSearch(query);

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  const results = data?.pages?.flatMap((page) => page.items) || [];
  const posts = results.flatMap((r) => r.posts?.data || []);
  const communities = results.flatMap((r) => r.communities?.data || []);
  const comments = results.flatMap((r) => r.comments?.data || []);

  const tabClasses = (tab) =>
    `px-4 text-sm py-2 cursor-pointer transition-colors ${
      activeTab === tab
        ? "border-b-2 border-berry text-berry dark:text-white"
        : "text-black dark:text-white hover:text-berry"
    }`;

  const renderSkeleton = () => {
    switch (activeTab) {
      case t("Main.Posts"):
        return Array.from({ length: 3 }).map((_, i) => (
          <PostSkeleton key={i} />
        ));
      case t("Main.Communities"):
        return Array.from({ length: 5 }).map((_, i) => (
          <CommunitySkeleton key={i} />
        ));
      case t("Main.Comments"):
        return Array.from({ length: 5 }).map((_, i) => (
          <CommentSkeleton key={i} />
        ));
      default:
        return null;
    }
  };

  return (
    <div className="w-full mt-4 py-2 ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6">
      <div className="max-w-screen-lg lg:mx-auto">
        {/* --- Tabs --- */}
        <div className="flex gap-6 pb-6 w-full border-b border-gray-200 dark:border-dark-active-secondary">
          {[t("Main.Posts"), t("Main.Communities"), t("Main.Comments")].map(
            (tab) => (
              <div
                key={tab}
                className={tabClasses(tab)}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </div>
            )
          )}
        </div>

        {/* --- Content Area --- */}
        <div className="transition-all duration-300 mt-4 space-y-4">
          {isLoading ? (
            renderSkeleton()
          ) : (
            <>
              {activeTab === t("Main.Posts") && <Posts posts={posts} />}
              {activeTab === t("Main.Communities") && (
                <Communities communities={communities} />
              )}
              {activeTab === t("Main.Comments") && (
                <CommentThread comments={comments} searchComment={true} />
              )}
            </>
          )}
          {hasNextPage && <div ref={loaderRef} className="h-4" />}
          {isFetchingNextPage && renderSkeleton()}
        </div>
      </div>
    </div>
  );
};

export default Tabs;
