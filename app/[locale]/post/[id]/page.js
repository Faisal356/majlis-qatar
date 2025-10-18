"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import PostCard from "@/components/cards/PostCard";
import CommunityCard from "@/components/cards/CommunityCard";
import CommentInput from "@/components/comments/CommentInput";
import CommentThread from "@/components/comments/CommentThread";
import SortDropdown from "@/components/comments/SortDropDown";
import Footer from "@/components/common/Footer";
import HomeSidebarSkeleton from "@/components/skeletons/PostSkeleton/HomeSidebarSleleton";
import SinglePostSkeleton from "@/components/skeletons/PostSkeleton/SinglePostSkeleton";
import CommentSkeleton from "@/components/comments/CommentSkeleton";

import { useSinglePost } from "@/lib/queries/PostQueries";
import {
  useMainCommunities,
  useTrendingCommunities,
} from "@/lib/queries/CommunityQueries";
import { useFetchComments } from "@/lib/queries/CommentQuries";
import { useCreateComment } from "@/lib/mutations/CommentMutations";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { viewPostCount } from "@/services/PostService";
import { useQueryClient } from "@tanstack/react-query";
import useSocketStore from "@/store/useSocketStore";
import useAuthStore from "@/store/useAuthStore";
import useGlobalStore from "@/store/useGlobalStore";
import SimplePostCard from "@/components/cards/SimplePostCard";
import HRLine from "@/components/common/HRLine";
import SharePost from "@/components/posts/SharePost";
import MainCommunityCard from "@/components/cards/MainCommunityCard";
import Dropdown from "@/components/FormControls/Dropdown";
import { ArrowDown, ArrowUp, Clock, History, X } from "lucide-react";
import NoData from "@/components/profile/NoData";
import { AnimatePresence, motion } from "framer-motion";

export default function PostPage() {
  const t = useTranslations();
  const { id: postId } = useParams();
  const { connectSocket, socket } = useSocketStore();
  const [shareModal, setShareModal] = useState(false);
  const [switchSection, setSwitchSection] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState(false);

  // 🔹 Replace with your actual logged-in user ID from store/session
  const currentUserId = useAuthStore((state) => state.data?.id);

  const [selected, setSelected] = useState(t("Main.Top"));
  const [isFocused, setIsFocused] = useState(false);
  const [formData, setFormData] = useState({ postId, content: "" });

  const queryClient = useQueryClient();

  const { data: postData, isLoading: postLoading } = useSinglePost(postId);
  const { data: trending, isLoading: isTrendingLoading } =
    useTrendingCommunities();
  const trendingCommunities = trending?.data?.Trending || [];

  const visibleCommunities = expanded
    ? trendingCommunities
    : trendingCommunities.slice(0, 4);

  const sortOptions = [
    {
      value: "top",
      label: t("Main.Top"),
      icon: <ArrowUp className="w-4 h-4 text-blue-500" />,
    },
    {
      value: "bottom",
      label: t("Main.Bottom"),
      icon: <ArrowDown className="w-4 h-4 text-red-500" />,
    },
    {
      value: "latest",
      label: t("Main.Latest"),
      icon: <Clock className="w-4 h-4 text-green-500" />,
    },
    {
      value: "oldest",
      label: t("Main.Oldest"),
      icon: <History className="w-4 h-4 text-gray-500" />,
    },
  ];

  const selectedOption = sortOptions.find((o) => o.value === selected);

  const {
    data: commentsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFetchComments(postId, selected);

  const { data: communityData, isLoading: RecentLoading } =
    useMainCommunities();

  const recentPosts = communityData?.pages[0]?.items?.data?.recentPosts || [];
  const visiblePosts = expandedPosts ? recentPosts : recentPosts.slice(0, 4);

  const totalComments = postData?.data?.post?.commentCount || 0;
  const loadedCommentsCount =
    commentsData?.pages.reduce((acc, page) => acc + page.items.length, 0) || 0;

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage && loadedCommentsCount < totalComments,
    isLoading: isFetchingNextPage,
    onLoadMore: () => {
      if (loadedCommentsCount < totalComments) {
        fetchNextPage();
      }
    },
  });

  const mutation = useCreateComment();

  const createCommentHandler = async () => {
    const payload = { data: formData, isEdit: false, id: null };

    try {
      const res = await mutation.mutateAsync(payload);
      if (res?.status === "success") {
        setFormData((prev) => ({ ...prev, content: "" }));
        setIsFocused(false);

        queryClient.setQueryData(["comments", postId, selected], (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: [
              {
                ...oldData.pages[0],
                items: [
                  {
                    ...res.data,
                    replies: [],
                    isUser: res.data.userId === currentUserId,
                  },
                  ...oldData.pages[0].items,
                ],
              },
              ...oldData.pages.slice(1),
            ],
          };
        });

        queryClient.setQueryData(["postDetails", postId], (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              post: {
                ...oldData.data.post,
                commentCount: (oldData.data.post.commentCount || 0) + 1,
              },
            },
          };
        });
      }
    } catch (error) {
      toast.error(t("PopUp.FailComment"));
    }
  };

  useEffect(() => {
    viewPostCount(postId).catch(() => {});
  }, [postId]);

  useEffect(() => {
    connectSocket();
    if (!socket || !postId) return;
    socket.emit("join-post", postId);
  }, [socket, postId]);

  useEffect(() => {
    connectSocket();
    if (!socket || !postId) return;

    const handleNewComment = (data) => {
      const isEditAction = data.action === "edit";
      const comment = {
        ...(data.comment || {
          _id: data.commentId,
          postId: data.postId,
          parentId: data.parentId,
          content: data.content,
          username: data.username,
          profilePicture: data.profilePicture,
          createdAt: data.createdAt,
          replyCount: 0,
          upvoteCount: 0,
          downvoteCount: 0,
          upvotes: [],
          downvotes: [],
          isFlagged: false,
          deletedAt: null,
          replies: [],
          userId: data?.userId,
        }),
      };

      queryClient.setQueryData(["comments", postId, selected], (oldData) => {
        if (!oldData) return oldData;

        const updateCommentRecursive = (items) =>
          items.map((item) => {
            if (item._id === comment._id) {
              return { ...item, ...comment, replies: item.replies || [] };
            }
            if (item.replies?.length) {
              return { ...item, replies: updateCommentRecursive(item.replies) };
            }
            return item;
          });

        const existsInTree = (items) =>
          items.some((item) => {
            if (item._id === comment._id) return true;
            if (item.replies?.length) return existsInTree(item.replies);
            return false;
          });

        const insertReplyRecursive = (items) =>
          items.map((item) => {
            if (item._id === comment.parentId) {
              return {
                ...item,
                replies: [comment, ...(item.replies || [])],
                replyCount: (item.replyCount || 0) + 1,
              };
            }
            if (item.replies?.length) {
              return { ...item, replies: insertReplyRecursive(item.replies) };
            }
            return item;
          });

        if (isEditAction) {
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: updateCommentRecursive(page.items),
            })),
          };
        }

        if (data.type === "comment" && !comment.parentId) {
          if (existsInTree(oldData.pages.flatMap((p) => p.items))) {
            return oldData;
          }
          return {
            ...oldData,
            pages: [
              {
                ...oldData.pages[0],
                items: [comment, ...oldData.pages[0].items],
              },
              ...oldData.pages.slice(1),
            ],
          };
        }

        if (
          (data.type === "comment" && comment.parentId) ||
          data.type === "reply"
        ) {
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: insertReplyRecursive(page.items),
            })),
          };
        }

        return oldData;
      });

      if (!isEditAction && data.type === "comment" && !comment.parentId) {
        queryClient.setQueryData(["postDetails", postId], (old) => {
          if (!old) return old;
          return {
            ...old,
            data: {
              ...old.data,
              post: {
                ...old.data.post,
                commentCount: old.data.post.commentCount || 0,
              },
            },
          };
        });
      }
    };

    const handleDeletedComment = (data) => {
      const deletedCommentId = data.commentId;
      const parentId = data.parentId;

      const removeCommentRecursive = (items) => {
        return items
          .filter((item) => item._id !== deletedCommentId)
          .map((item) => ({
            ...item,
            replies: item.replies ? removeCommentRecursive(item.replies) : [],
            replyCount:
              item._id === parentId
                ? Math.max((item.replyCount || 1) - 1, 0)
                : item.replyCount,
          }));
      };

      queryClient.setQueryData(["comments", postId, selected], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: removeCommentRecursive(page.items),
          })),
        };
      });

      queryClient.setQueryData(["postDetails", postId], (old) => {
        if (!old) return old;
        const oldCount = old.data.post.commentCount || 0;
        return {
          ...old,
          data: {
            ...old.data,
            post: {
              ...old.data.post,
              commentCount: oldCount > 0 ? oldCount - 1 : 0,
            },
          },
        };
      });
    };

    socket.on("new-comment", handleNewComment);
    socket.on("comment-deleted", handleDeletedComment);

    return () => {
      socket.off("new-comment", handleNewComment);
      socket.off("comment-deleted", handleDeletedComment);
    };
  }, [socket, postId, selected, queryClient]);

  const flattenedComments =
    commentsData?.pages
      ?.flatMap((page) => page.items)
      ?.filter(
        (comment, index, self) =>
          index === self.findIndex((c) => c._id === comment._id)
      ) || [];

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-[992px] lg:mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <div className="flex flex-col w-full space-y-2">
          {postLoading ? (
            <SinglePostSkeleton />
          ) : postData?.data ? (
            <>
              <MainCommunityCard
                item={{
                  ...postData?.data?.community,
                  post: { ...postData?.data?.post },
                }}
                setShareModal={setShareModal}
                saveHide={false}
              />
              {currentUserId ? (
                <CommentInput
                  loading={mutation?.isPending}
                  formData={formData}
                  setFormData={setFormData}
                  onClick={createCommentHandler}
                  isFocused={isFocused}
                  setIsFocused={setIsFocused}
                />
              ) : (
                <div className="p-4 text-center text-sm text-white border rounded-md bg-berry">
                  {t("Main.LoginToComment")}
                </div>
              )}

              <div className="flex flex-col gap-3 px-2 py-3 border-b border-gray-200 dark:border-[#3F3F3F] bg-gray-50 dark:bg-dark-active-secondary">
                <Dropdown
                  label={t("Main.SortBy")}
                  options={sortOptions}
                  value={selected}
                  onChange={(val) => setSelected(val)}
                  className="flex-1"
                />

                {/* Chip with Icon */}
                {selectedOption && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                      {selectedOption.icon}
                      {selectedOption.label}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => setSelected("")} // reset to default
                      />
                    </span>
                  </div>
                )}
              </div>
              <CommentThread
                comments={flattenedComments}
                postId={postId}
                selected={selected}
                searchComment={false}
                currentUserId={currentUserId}
              />
            </>
          ) : (
            <NoData message={t("PopUp.NoPostFound")} />
          )}
          {hasNextPage && <div ref={loaderRef} className="h-4" />}
          {isFetchingNextPage && <CommentSkeleton count={6} />}
        </div>

        <aside className="w-full hidden lg:block">
          <div className="sticky top-6 max-h-[calc(100vh-48px)] space-y-4 scrollbar-hide overflow-y-auto pr-2">
            {isTrendingLoading || RecentLoading ? (
              <HomeSidebarSkeleton />
            ) : (
              <>
                {switchSection && (
                  <div className="bg-wisp dark:bg-dark-card-secondary space-y-6 rounded-sm border p-4 border-mercury dark:border-gray-800">
                    <div className="flex text-base font-semibold justify-between items-center pb-4">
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
      {shareModal && (
        <SharePost
          show={() => setShareModal(true)}
          onClose={() => setShareModal(false)}
        />
      )}
    </div>
  );
}
