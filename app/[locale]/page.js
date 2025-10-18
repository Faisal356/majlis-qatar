"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";

import {
  useRelatedCommunities,
  useTrendingCommunities,
  useMainCommunities,
} from "@/lib/queries/CommunityQueries";

import HRLine from "@/components/common/HRLine";
import CommunitySkeleton from "@/components/skeletons/PostSkeleton/SkeletonCommunity";
import PostCardSkeleton from "@/components/skeletons/PostSkeleton/PostCardSkeleton";
import MainCommunityCard from "@/components/cards/MainCommunityCard";
import CommunityCard from "@/components/cards/CommunityCard";
import SimplePostCard from "@/components/cards/SimplePostCard";
import Footer from "@/components/common/Footer";
import Error from "@/components/common/Error";
import HomeSidebarSkeleton from "@/components/skeletons/PostSkeleton/HomeSidebarSleleton";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import useSocketStore from "@/store/useSocketStore";
import useAuthStore from "@/store/useAuthStore";
import PostImage from "@/public/images/post.png";
import { ArrowUp } from "lucide-react";
import { getImageSrc } from "@/lib/utils";
import SharePost from "@/components/posts/SharePost";
import NoData from "@/components/profile/NoData";
import { AnimatePresence, motion } from "framer-motion";

const SKELETON_COUNTS = {
  COMMUNITIES: 6,
  POSTS: 3,
  RECENT_POSTS: 6,
};

const DefaultCommunityImage = ({
  width = 110,
  height = 150,
  communityName = "Community",
}) => {
  const t = useTranslations();
  return (
    <div
      className="flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-dashed border-gray-300"
      style={{ width, height }}
    >
      <div className="text-gray-400 text-2xl mb-1">🏞️</div>
      <div className="text-gray-500 text-xs text-center px-2 font-medium">
        {communityName}
      </div>
      <div className="text-gray-400 text-xs mt-1">{t("Main.NoImage")}</div>
    </div>
  );
};

// Mini popup for new posts icons
function NewPostsPopup({ posts, onPostClick }) {
  if (!posts?.length) return null;

  return (
    <div
      className="fixed top-16 left-[50%] translate-x-[-50%] bg-blue-500 shadow-sm rounded-full px-4 py-2 flex items-center space-x-3 cursor-pointer z-50"
      aria-label="New posts popup"
      onClick={onPostClick}
    >
      <span className="font-semibold text-white flex items-center gap-1">
        <ArrowUp /> {t("Main.NewPosts")}
      </span>
      {posts.map((post) => {
        const imgSrc =
          post.content?.images?.length > 0
            ? post.content.images[0]
            : post.communityIcon || PostImage;

        return (
          <Image
            key={post.postId}
            src={imgSrc}
            alt={post.title || "New post"}
            width={40}
            height={40}
            className="rounded-full object-cover w-10 h-10 border border-gray-300"
            style={{ cursor: "pointer" }}
          />
        );
      })}
    </div>
  );
}

export default function Home() {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const socket = useSocketStore((state) => state.socket);
  const userId = useAuthStore((state) => state.data?.id);
  const [shareModal, setShareModal] = useState(false);
  // const [count, setCount] = useState(3); // default mobile
  const [switchSection, setSwitchSection] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState(false);

  const { data, error, isLoading } = useRelatedCommunities();
  const communities = data?.data?.communities || [];

  const { data: trending, isLoading: isTrendingLoading } =
    useTrendingCommunities(userId);
  const trendingCommunities = trending?.data?.Trending || [];

  const visibleCommunities = expanded
    ? trendingCommunities
    : trendingCommunities.slice(0, 4);

  const {
    data: communityData,
    error: communityError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: communityIsLoading,
  } = useMainCommunities();

  const recentPosts = communityData?.pages[0]?.items?.data?.recentPosts || [];
  const visiblePosts = expandedPosts ? recentPosts : recentPosts.slice(0, 4);

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  const [newPostPopup, setNewPostPopup] = useState(null);

  // Ref for scrolling to top of posts section
  const postsTopRef = useRef(null);

  // Register user for socket
  useEffect(() => {
    if (!socket || !userId) return;
    socket.emit("register-user", userId);
    return () => {
      socket.emit("leave-user-room", userId);
    };
  }, [socket, userId]);

  // Listen for new post events
  useEffect(() => {
    if (!socket) return;

    socket.on("new-post", (payload) => {
      if (payload.userId === userId) return;
      const posts = payload.posts || [];
      setNewPostPopup({ posts: posts.slice(0, 3) });
    });

    return () => {
      socket.off("new-post");
    };
  }, [socket, userId]);

  const handlePopupPostClick = () => {
    if (!newPostPopup?.posts?.length) return;
    queryClient.setQueryData(["MainCommunities"], (oldData) => {
      if (!oldData?.pages?.length) return oldData;

      const mappedNewPosts = newPostPopup?.posts?.map((p) => ({
        id: p.communityId,
        name: p.communityTitle || "",
        slug: p.communityTitle || "",
        iconUrl: p.communityIcon || null,
        post: {
          id: p.postId,
          title: p.title,
          createdAt: p.createdAt,
          text: p.content?.text || null,
          images: p.content?.images || [],
          poll: p.content?.poll || null,
        },
        creator: {
          userId: p.createdBy?.userId,
          username: p.createdBy?.username,
          createdByProfile: p.createdBy?.profilePicture,
        },
      }));

      return {
        ...oldData,
        pages: oldData.pages.map((page, pageIndex) => {
          if (pageIndex === 0) {
            return {
              ...page,
              items: {
                ...page.items,
                data: {
                  ...page.items.data,
                  communities: [
                    ...mappedNewPosts,
                    ...(page.items.data.communities || []),
                  ],
                },
              },
            };
          }
          return page;
        }),
      };
    });
    setNewPostPopup(null);

    // Scroll to top of posts section
    if (postsTopRef.current) {
      postsTopRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  if (error || communityError) {
    return (
      <Error>{error?.response?.data?.message || communityError?.message}</Error>
    );
  }

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-[992px] lg:mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        {/* Main Contenting */}
        <div className="flex flex-col w-full space-y-6">
          {/* Explore Communities */}
          <div className="mt-0">
            <h2 className="font-bold text-lg mb-3">
              {t("Main.ExploreCommunities")}
            </h2>
            <div className="overflow-x-auto scrollbar-hide">
              <div className="flex gap-1.5">
                {isLoading
                  ? Array.from({ length: 6 }).map((_, index) => (
                      <CommunitySkeleton key={index} />
                    ))
                  : communities.map((community, index) => (
                      <Link
                        href={`/communities/${community?.id}`}
                        key={index}
                        className="relative rounded-2xl overflow-hidden flex-shrink-0"
                      >
                        {community?.iconUrl ? (
                          <Image
                            src={getImageSrc(community)}
                            alt={`${community.name || "Community"} banner`}
                            className="w-[100px] h-[140px] object-cover"
                            width={100}
                            height={120}
                          />
                        ) : (
                          <DefaultCommunityImage
                            width={100}
                            height={150}
                            communityName={community.name}
                          />
                        )}

                        {/* Small banner/avatar image on top-left */}
                        {community?.bannerUrl && (
                          <div className="absolute top-2 left-2 z-20">
                            <Image
                              src={community?.bannerUrl}
                              alt={`${community.name || "Community"} small banner`}
                              width={30}
                              height={30}
                              className="rounded-full border-2 border-white shadow-md"
                            />
                          </div>
                        )}

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40" />

                        {/* Community name */}
                        <div className="absolute bottom-2 left-0 right-0 p-2 z-10">
                          <h3
                            className="text-white text-sm text-center font-semibold truncate relative group"
                            title={community?.name} // native tooltip fallback
                          >
                            <span className="group relative">
                              {community?.name.length > 16
                                ? community?.name.slice(0, 12) + "..."
                                : community?.name || "Community"}
                              {/* Custom tooltip */}
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                                {community?.name}
                              </span>
                            </span>
                          </h3>
                        </div>
                      </Link>
                    ))}
              </div>
            </div>
          </div>

          {/* Community Posts */}
          <div ref={postsTopRef} className="space-y-2">
            {communityIsLoading ? (
              <div className="space-y-4">
                <PostCardSkeleton type="text" />
                <PostCardSkeleton type="image" />
                <PostCardSkeleton type="shared" />
              </div>
            ) : communityData?.pages?.some(
                (page) => page?.items?.data?.communities?.length > 0
              ) ? (
              communityData?.pages?.flatMap((page) =>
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
            {isFetchingNextPage && <PostCardSkeleton type="text" />}
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="w-full mt-6 hidden lg:block">
          <div className="sticky top-10 max-h-[100vh] min-h-[100vh] space-y-4 scrollbar-hide overflow-y-auto pr-2">
            {isTrendingLoading || communityIsLoading ? (
              <HomeSidebarSkeleton />
            ) : (
              <>
                {switchSection && (
                  <div className="bg-wisp dark:bg-dark-card-secondary space-y-2 rounded-sm border p-4 border-mercury dark:border-gray-800">
                    <div className="flex text-base font-semibold justify-between items-center pb-1">
                      <p className="text-berry dark:text-white text-sm">
                        {t("Main.BasedOnYourCommunities")}
                      </p>
                      <p
                        onClick={() => setSwitchSection(false)}
                        className="text-[#2B58EB] text-sm dark:text-white cursor-pointer"
                      >
                        {t("Main.Clear")}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <AnimatePresence>
                        {visibleCommunities.length > 0 ? (
                          visibleCommunities.map((item, index) => (
                            <motion.div
                              key={item.id || index}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              <CommunityCard item={item} hide />
                            </motion.div>
                          ))
                        ) : (
                          <NoData message={t("PopUp.NoTrending")} />
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Full width Show More / Show Less button */}
                    {trendingCommunities.length > 4 && (
                      <button
                        onClick={() => setExpanded(!expanded)}
                        className="w-full py-2 mt-2 text-sm rounded-full border 
                       border-mercury dark:border-gray-400 
                       bg-white hover:bg-gray-100 
                       dark:bg-dark-card-secondary dark:hover:bg-dark-card-primary 
                       text-berry dark:text-white transition"
                      >
                        {expanded ? t("Main.ShowLess") : t("Main.ShowMore")}
                      </button>
                    )}
                  </div>
                )}

                {/* === Recent Posts Sidebar Section === */}
                {!switchSection && (
                  <div className="bg-wisp dark:bg-dark-card-secondary rounded-sm px-5 pt-6 pb-6 border border-mercury dark:border-[#313030] overflow-y-auto scrollbar-hide">
                    <div className="flex text-base font-semibold justify-between items-center pb-4">
                      <p className="text-black uppercase text-sm dark:text-white pb-1">
                        {t("Main.RecentPosts")}
                      </p>
                      <p
                        onClick={() => setSwitchSection(true)}
                        className="text-[#2B58EB] text-sm dark:text-white cursor-pointer"
                      >
                        {t("Main.Clear")}
                      </p>
                    </div>

                    {recentPosts.length > 0 ? (
                      <>
                        <AnimatePresence>
                          {visiblePosts.map((item, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              <SimplePostCard item={item} />
                              <HRLine height="h-[1px]" my="my-4" />
                            </motion.div>
                          ))}
                        </AnimatePresence>

                        {/* Full width Show More / Show Less button */}
                        {recentPosts.length > 4 && (
                          <button
                            onClick={() => setExpandedPosts(!expandedPosts)}
                            className="w-full py-2 mt-2 text-sm rounded-full border 
                       border-mercury dark:border-gray-400 
                       bg-white hover:bg-gray-100 
                       dark:bg-dark-card-secondary dark:hover:bg-dark-card-primary 
                       text-berry dark:text-white transition"
                          >
                            {expandedPosts
                              ? t("Main.ShowLess")
                              : t("Main.ShowMore")}
                          </button>
                        )}
                      </>
                    ) : (
                      <NoData message={t("PopUp.NoRecentPost")} />
                    )}
                  </div>
                )}

                <Footer />
              </>
            )}
          </div>
        </aside>
      </div>

      {/* New Posts Popuping */}
      <NewPostsPopup
        posts={newPostPopup?.posts}
        onPostClick={handlePopupPostClick}
      />
      {shareModal && (
        <SharePost
          show={() => setShareModal(true)}
          onClose={() => setShareModal(false)}
        />
      )}
    </div>
  );
}
