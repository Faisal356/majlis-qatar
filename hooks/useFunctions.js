import {
  cancelPrivateRequest,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
} from "@/services/CommunityService";
import {
  deletePost,
  hidePost,
  savePost,
  sharePost,
} from "@/services/PostService";
import useSocketStore from "@/store/useSocketStore";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import { useTranslations } from "use-intl";

/** ✅ Helper: remove/update a post in all relevant caches */
const removePostFromCaches = (
  queryClient,
  postId,
  communityId,
  sort,
  deleted = false // true = delete, false = unsave
) => {
  // 🟢 Case 1: Unsave → only update postDetails (isSaved=false)
  if (!deleted) {
    queryClient.setQueryData(["postDetails", postId], (old) => {
      if (!old) return old;
      return {
        ...old,
        data: {
          ...old.data,
          post: {
            ...old.data.post,
            isSaved: false,
          },
        },
      };
    });
    return;
  }

  // 🟢 Case 2: Delete → remove from everywhere
  const updatePages = (old, updater) => {
    if (!old) return old;
    return {
      ...old,
      pages: old.pages.map((page) => updater(page)),
    };
  };

  // MainCommunities
  queryClient.setQueryData(["MainCommunities"], (old) =>
    updatePages(old, (page) => ({
      ...page,
      items: {
        ...page.items,
        data: {
          ...page.items.data,
          communities: page.items.data.communities.filter(
            (c) => c?.post?.id !== postId
          ),
        },
      },
    }))
  );

  // CommunityById
  queryClient.setQueryData(["communityById", communityId, sort], (old) =>
    updatePages(old, (page) => ({
      ...page,
      community: page.community.postCount - 1,
      posts: page.posts.filter((post) => post._id !== postId),
    }))
  );

  // User posts
  queryClient.setQueryData(["user-posts"], (old) =>
    updatePages(old, (page) => ({
      ...page,
      items: {
        ...page.items,
        items: page.items.items.filter((item) => item.id !== postId),
      },
    }))
  );

  // User voted
  queryClient.setQueryData(["user-voted"], (old) =>
    updatePages(old, (page) => ({
      ...page,
      items: {
        ...page.items,
        items: page.items.items.filter((item) => item.post.id !== postId),
      },
    }))
  );

  // User saved posts
  queryClient.setQueryData(["user-saved-posts"], (old) =>
    updatePages(old, (page) => ({
      ...page,
      items: {
        ...page.items,
        items: page.items.items.filter((item) => item.id !== postId),
      },
    }))
  );

  // User histories
  queryClient.setQueryData(["user-histories"], (old) =>
    updatePages(old, (page) => ({
      ...page,
      posts: page.posts?.filter((item) => item.id !== postId) || [],
      votes: page.votes?.filter((item) => item.post?.id !== postId) || [],
      comments: page.comments?.filter((item) => item.post?.id !== postId) || [],
    }))
  );

  // PostDetails → clear completely
  queryClient.setQueryData(["postDetails", postId], null);
};

export const useFunctions = ({
  item = null,
  community = null,
  postId,
  setOpenDropdown,
  shareRef,
  sort = "",
}) => {
  const activeCommunity = community || item;
  const [isFollow, setIsFollow] = useState(activeCommunity?.isMember || false);
  const [requested, setRequested] = useState(
    activeCommunity?.requested || false
  );

  // ✅ Separate loading states
  const [saveLoading, setSaveLoading] = useState(false);
  const [hideLoading, setHideLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(item?.post?.isSaved);

  const socket = useSocketStore((state) => state.socket);

  const locale = useLocale();
  const t = useTranslations();
  const queryClient = useQueryClient();

  /** ✅ Save post (unsave only updates isSaved) */
  const savePostHandler = async () => {
    setSaveLoading(true);
    try {
      const res = await savePost(postId);
      if (res?.status === "success") {
        setSaveStatus((prev) => !prev);
        setOpenDropdown(null);

        // If unsaving → update only isSaved, don’t remove
        if (saveStatus === true) {
          removePostFromCaches(
            queryClient,
            postId,
            activeCommunity?.id,
            sort,
            false
          );
        }
      }
    } catch {
      toast.error(t("PopUp.FailSave"));
    } finally {
      setSaveLoading(false);
    }
  };

  /** ✅ Delete community */
  const deletedCommunity = async () => {
    setDeleteLoading(true);
    try {
      await deleteCommunity(community?.id);
      setOpenDropdown(null);

      queryClient.setQueryData(["getAllCommunities"], (old) => {
        if (!old?.communities) return old;
        return {
          ...old,
          communities: old.communities.filter((c) => c.id !== community?.id),
        };
      });
    } catch {
      toast.error(t("PopUp.FailDeleteComm"));
    } finally {
      setDeleteLoading(false);
    }
  };

  /** ✅ Delete post (always remove from everywhere) */
  const deletePostHandler = async () => {
    setDeleteLoading(true);
    try {
      const res = await deletePost(postId);
      if (res?.status === "success") {
        setOpenDropdown(null);
        removePostFromCaches(
          queryClient,
          postId,
          activeCommunity?.id,
          sort,
          true
        );
      }
    } catch {
      toast.error(t("PopUp.FailDelete"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const hidePostHandler = async () => {
    setHideLoading(true);
    try {
      const res = await hidePost(postId);
      if (res?.status === "success") {
        setOpenDropdown(null);
        removePostFromCaches(
          queryClient,
          postId,
          activeCommunity?.id,
          sort,
          true
        );
      }
    } catch {
      toast.error(t("PopUp.FailHide"));
    } finally {
      setHideLoading(false);
    }
  };

  /** ✅ Copy post lin*/
  const copyPostLink = async () => {
    const url = `${process.env.NEXT_PUBLIC_BASE_URL}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      shareRef?.current?.triggerShare();
      await sharePost({
        originalPostId: postId,
        communityId: activeCommunity?.id,
      });
      setOpenDropdown(null);
      toast.success(t("PopUp.LinkCopied"));
    } catch {
      toast.error(t("PopUp.LinkError"));
    }
  };

  /** ✅ Join community */
  const handleJoin = async (id) => {
    const isPublic =
      activeCommunity?.community_status === "public" ||
      activeCommunity?.status === "public";

    if (isPublic) setIsFollow(true);
    else setRequested(true);

    setJoinLoading(true);
    try {
      await joinCommunity(id);
    } catch {
      if (isPublic) setIsFollow(false);
      else setRequested(false);
      toast.error(t("PopUp.FailJoin"));
    } finally {
      setJoinLoading(false);
    }
  };

  /** ✅ Leave community */
  const handleLeave = async (id) => {
    setIsFollow(false);
    setLeaveLoading(true);
    try {
      await leaveCommunity(id);
    } catch {
      setIsFollow(true);
      toast.error(t("PopUp.FailLeave"));
    } finally {
      setLeaveLoading(false);
    }
  };

  /** ✅ Cancel private request */
  const handleCancelPrivateRequest = async (id) => {
    setRequested(false);
    setLeaveLoading(true);
    try {
      await cancelPrivateRequest(id);
    } catch {
      setRequested(true);
      toast.error(t("PopUp.FailCancel"));
    } finally {
      setLeaveLoading(false);
    }
  };

  /** ✅ Main button click */
  const handleButtonClick = async (e) => {
    if (joinLoading || leaveLoading) return;

    const id = activeCommunity?.id;
    const isPrivate =
      activeCommunity?.community_status === "private" ||
      activeCommunity?.status === "private";

    if (isFollow) {
      await handleLeave(id);
    } else if (!isFollow && (!isPrivate || !requested)) {
      await handleJoin(id);
    } else if (requested) {
      await handleCancelPrivateRequest(id);
    }
  };

  return {
    handleButtonClick,
    savePostHandler,
    deletePostHandler,
    copyPostLink,
    isFollow,
    requested,
    saveLoading,
    deleteLoading,
    joinLoading,
    leaveLoading,
    saveStatus,
    deletedCommunity,
    hidePostHandler,
    hideLoading,
  };
};
