import { useNotifications } from "@/lib/queries/NotificationQueries";
import { useInfiniteScroll } from "./useInfiniteScroll";
import { useQueryClient } from "@tanstack/react-query";
import { readNotifications } from "@/services/NotificationService";
import { useState } from "react";
import { useLocale } from "next-intl";
import {
  ThumbsUp,
  ThumbsDown,
  Bell,
  Users,
  FileText,
  MessageCircle,
  Share2,
  CheckCircle,
  UserPlus,
  Reply,
  UserMinus,
  Circle,
} from "lucide-react";
import { approvedCommunity, cancelCommunity, NotiRequestCommunity } from "@/services/CommunityService";
import { toast } from "react-toastify";

export function useNotificationsWithRead(filter = "",id) {
  const queryClient = useQueryClient();
  const [loadingMap, setLoadingMap] = useState({});
  const locale = useLocale();
  const setLoadingFor = (id, value) => {
    setLoadingMap((prev) => ({ ...prev, [id]: value }));
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useNotifications(filter?.type, filter?.status,id);

  const notifications = data?.pages.flatMap((page) => page.items) ?? [];

  // Optimistic update for single notification
  const markAsRead = async (id) => {
    queryClient.setQueryData(["notifications", filter?.type, filter?.status], (oldData) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: page.items.map((n) =>
            n._id === id ? { ...n, isRead: true } : n
          ),
        })),
      };
    });

    try {
      await readNotifications(id);
      // Optionally refetch to stay consistent
      queryClient.invalidateQueries(["notifications", filter?.type, filter?.status]);
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  // Optimistic update for all
  const markAllAsRead = async (ids) => {
    queryClient.setQueryData(["notifications", filter?.type, filter?.status], (oldData) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: page.items.map((n) =>
            ids.includes(n._id) ? { ...n, isRead: true } : n
          ),
        })),
      };
    });

    try {
      await Promise.all(ids.map((id) => readNotifications(id)));
      queryClient.invalidateQueries(["notifications", filter?.type, filter?.status]);
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const isRead = (id) => {
    return notifications.find((n) => n._id === id)?.isRead ?? false;
  };

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const loaderRef = useInfiniteScroll({
    hasMore: hasNextPage,
    isLoading: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  });

  const renderIcon = (type) => {
    switch (type) {
      case "like":
        return <ThumbsUp className="text-blue-500 w-4 h-4" />;
      case "communityJoin":
        return <UserPlus className="text-green-500 w-4 h-4" />;
      case "communityJoinRequest":
        return <UserMinus className="text-green-500 w-4 h-4" />;
      case "communityJoinApproval":
        return <CheckCircle className="text-green-500 w-4 h-4" />;
      case "communityJoinCancelled":
        return <Circle className="text-red-500 w-4 h-4" />;
      case "dislike":
        return <ThumbsDown className="text-red-900 w-4 h-4" />;
      case "community":
        return <Users className="text-blue-500 w-4 h-4" />;
      case "post":
        return <FileText className="text-purple-500 w-4 h-4" />;
      case "comment":
        return <MessageCircle className="text-orange-500 w-4 h-4" />;
      case "reply":
        return <Reply className="text-teal-500 w-4 h-4" />;
      case "share":
        return <Share2 className="text-teal-500 w-4 h-4" />;
      default:
        return <Bell className="text-yellow-500 w-4 h-4" />;
    }
  };

  const renderLink = (type, communityId, postId) => {
    switch (type) {
      case "community":
      case "communityJoinApproval":
      case "communityJoin":
      case "communityJoinRequest":
      case "communityJoinCancelled":
        return `/${locale}/communities/${communityId}`;
      case "post":
      case "like":
      case "dislike":
      case "comment":
      case "share":
      case "reply":
        return `/${locale}/post/${postId}`;
      default:
        return `/${locale}/post/${postId}`;
    }
  };

  const getSubText = (n) => {
    if (n.type === "community") return n?.meta?.community?.description;
    if (["like", "dislike", "post"].includes(n.type)) return n?.meta?.postTitle;
    return null;
  };

  const handleApproved = async (id, status, notID) => {
    setLoadingFor(notID, true);
    const previousData = queryClient.getQueryData(["notifications", filter?.type, filter?.status]);
    queryClient.setQueryData(["notifications", filter?.type, filter?.status], (oldData) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: page.items.map((n) =>
            n._id === notID ? { ...n, requestStatus: "accepted" } : n
          ),
        })),
      };
    });

    try {
      await approvedCommunity(id);
      await NotiRequestCommunity(notID, status);
      toast.success(t("PopUp.ApproveCommunity"));
    } catch (error) {
      queryClient.setQueryData(["notifications", filter?.type, filter?.status], previousData);
      toast.error(t("PopUp.FailApprove"));
    } finally {
      setLoadingFor(notID, false);
    }
  };

  const handleCancel = async (id, status, notID) => {
    setLoadingFor(notID, true);
    const previousData = queryClient.getQueryData(["notifications", filter?.type, filter?.status]);
    queryClient.setQueryData(["notifications", filter?.type, filter?.status], (oldData) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: page.items.map((n) =>
            n._id === notID ? { ...n, requestStatus: "rejected" } : n
          ),
        })),
      };
    });

    try {
      await cancelCommunity(id);
      await NotiRequestCommunity(notID, status);
      toast.success(t("PopUp.LeaveCommunity"));
    } catch (error) {
      queryClient.setQueryData(["notifications", filter?.type, filter?.status], previousData);
      toast.error(t("PopUp.FailLeave"));
    } finally {
      setLoadingFor(notID, false);
    }
  };

  // ✅ Filter notifications before rendering
  const filteredNotifications = notifications.filter((n) => {
    let matchStatus = true;
    if (filter.status === "read") matchStatus = n.isRead === true;
    if (filter.status === "unread") matchStatus = n.isRead === false;

    let matchType = true;
    if (filter.type) matchType = n.type === filter.type;

    return matchStatus && matchType;
  });


  return {
    notifications,
    unreadNotifications,
    isLoading,
    isFetchingNextPage,
    loaderRef,
    hasNextPage,
    markAsRead,
    markAllAsRead,
    isRead,
    renderIcon,
    renderLink,
    getSubText,
    handleApproved,
    handleCancel,
    filteredNotifications,
    loadingMap
  };
}