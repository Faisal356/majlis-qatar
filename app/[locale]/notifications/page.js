"use client";

import {
  ThumbsUp,
  ThumbsDown,
  Users,
  FileText,
  MessageCircle,
  Share2,
  CheckCircle,
  Circle,
  UserPlus,
  X,
  Reply,
  UserMinus,
  Filter,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Image from "next/image";
import { useNotificationsWithRead } from "@/hooks/useNotificationWithRead";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Dropdown from "@/components/FormControls/Dropdown";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const NotificationSkeleton = () => (
  <div className="flex items-start gap-3 p-6 bg-zircon dark:bg-dark-card-secondary rounded-sm animate-pulse">
    <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-full" />
    <div className="flex-1 space-y-3">
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-2/3"></div>
      <div className="h-2 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-12"></div>
  </div>
);

export default function NotificationsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { data: userData } = useAuthStore();

  const [filter, setFilter] = useState({ status: "", type: "" });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState({});

  const statusOptions = [
    {
      value: "read",
      label: t("Main.Notifications.read"),
      icon: <CheckCircle className="text-green-500 w-4 h-4" />,
    },
    {
      value: "unread",
      label: t("Main.Notifications.unread"),
      icon: <Circle className="text-red-500 w-4 h-4" />,
    },
  ];

  const typeOptions = [
    {
      value: "like",
      label: t("Main.Like"),
      icon: <ThumbsUp className="text-blue-500 w-4 h-4" />,
    },
    {
      value: "dislike",
      label: t("Main.Dislike"),
      icon: <ThumbsDown className="text-red-900 w-4 h-4" />,
    },
    {
      value: "comment",
      label: t("Main.Comment"),
      icon: <MessageCircle className="text-red-500 w-4 h-4" />,
    },
    {
      value: "reply",
      label: t("Main.Reply"),
      icon: <Reply className="text-orange-500 w-4 h-4" />,
    },
    {
      value: "share",
      label: t("Main.Share"),
      icon: <Share2 className="text-teal-500 w-4 h-4" />,
    },
    {
      value: "community",
      label: t("Main.Community"),
      icon: <Users className="text-blue-500 w-4 h-4" />,
    },
    {
      value: "communityJoinRequest",
      label: t("Main.JoinRequest"),
      icon: <UserMinus className="text-green-500 w-4 h-4" />,
    },
    {
      value: "communityJoin",
      label: t("Main.CommunityJoin"),
      icon: <UserPlus className="text-green-500 w-4 h-4" />,
    },
    {
      value: "communityJoinApproval",
      label: t("Main.RequestApproval"),
      icon: <CheckCircle className="text-green-600 w-4 h-4" />,
    },
    {
      value: "communityJoinCancelleed",
      label: t("Main.Cancelled"),
      icon: <Circle className="text-red-500 w-4 h-4" />,
    },
    {
      value: "post",
      label: t("Main.Post"),
      icon: <FileText className="text-purple-500 w-4 h-4" />,
    },
  ];

  const {
    notifications,
    isLoading,
    isFetchingNextPage,
    loaderRef,
    hasNextPage,
    markAsRead,
    markAllAsRead,
    renderIcon,
    renderLink,
    getSubText,
    handleApproved,
    handleCancel,
    filteredNotifications,
    loadingMap,
  } = useNotificationsWithRead(filter, userData?.id);

  const audioRef = useRef(null);

  useEffect(() => {
    if (!notifications?.length) return;
    const hasNewUnread = notifications.some((n) => !n.isRead);
    if (hasNewUnread && audioRef.current) {
      audioRef.current.play().catch(() => {});
      if (typeof window !== "undefined" && navigator.vibrate) {
        navigator.vibrate([200]);
      }
    }
  }, [notifications]);

  const selectedStatus = statusOptions.find((o) => o.value === filter.status);
  const selectedType = typeOptions.find((o) => o.value === filter.type);

  return (
    <div className="py-3 max-w-[992px] mx-auto">
      <audio ref={audioRef} src="/notification.wav" preload="auto" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <h1 className="text-lg font-semibold">
          {t("Main.Notifications.Notifications")}
        </h1>
        <button
          onClick={() => markAllAsRead(notifications.map((n) => n._id))}
          className="text-sm text-blue-500 hover:underline"
        >
          {t("Main.Notifications.MarkAllRead")}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4">
        {/* Mobile filters */}
        <div className="sm:hidden">
          <button
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 dark:bg-dark-active-secondary rounded-md w-full"
          >
            <Filter className="w-4 h-4" />
            {t("Main.Filters")}
            {mobileFiltersOpen && <X className="w-4 h-4 ml-auto" />}
          </button>

          {mobileFiltersOpen && (
            <div className="mt-3 space-y-3 p-3 rounded-md bg-gray-50 dark:bg-dark-active-secondary border border-gray-200 dark:border-[#3F3F3F]">
              <Dropdown
                label={t("Main.SortByStatus")}
                options={statusOptions}
                value={filter.status || ""}
                onChange={(val) =>
                  setFilter((prev) => ({ ...prev, status: val }))
                }
                className="w-full"
              />
              <Dropdown
                label={t("Main.SortByType")}
                options={typeOptions}
                value={filter.type || ""}
                onChange={(val) =>
                  setFilter((prev) => ({ ...prev, type: val }))
                }
                className="w-full"
              />
            </div>
          )}
        </div>

        {/* Desktop filters */}
        <div className="hidden sm:flex gap-3 px-3 py-3 border-b border-gray-200 dark:border-[#3F3F3F] bg-gray-50 dark:bg-dark-active-secondary rounded-md">
          <Dropdown
            label={t("Main.SortByStatus")}
            options={statusOptions}
            value={filter.status || ""}
            onChange={(val) => setFilter((prev) => ({ ...prev, status: val }))}
            className="flex-1"
          />
          <Dropdown
            label={t("Main.SortByType")}
            options={typeOptions}
            value={filter.type || ""}
            onChange={(val) => setFilter((prev) => ({ ...prev, type: val }))}
            className="flex-1"
          />
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedStatus && (
            <span className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-2 ml-3 py-1 rounded-full">
              {selectedStatus.icon}
              {selectedStatus.label}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => setFilter((prev) => ({ ...prev, status: "" }))}
              />
            </span>
          )}
          {selectedType && (
            <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 ml-3 py-1 rounded-full">
              {selectedType.icon}
              {selectedType.label}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => setFilter((prev) => ({ ...prev, type: "" }))}
              />
            </span>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="space-y-4 px-2 py-3">
        {isLoading ? (
          Array(8)
            .fill(0)
            .map((_, i) => <NotificationSkeleton key={i} />)
        ) : filteredNotifications?.length > 0 ? (
          filteredNotifications.map((n) => {
            const isExpanded = expanded[n._id] || false;
            const subText = getSubText(n);

            return (
              <Link
                href={renderLink(n.type, n.communityId, n.eventRef?.postId)}
                key={n._id}
              >
                <div
                  onClick={() => markAsRead(n._id)}
                  className={`flex items-center gap-3 p-4 my-2 rounded-md cursor-pointer transition ${
                    n.isRead
                      ? "bg-white dark:bg-dark-primary"
                      : "bg-zircon dark:bg-dark-card-secondary"
                  } hover:bg-haze hover:dark:bg-dark-card-primary relative`}
                >
                  {!n.isRead && (
                    <span className="absolute top-2 ltr:right-2 rtl:left-2 w-2 h-2 bg-red-500 rounded-full" />
                  )}

                  {/* Avatar + Icon */}
                  <div className="relative flex-shrink-0">
                    <Image
                      src={n.meta.actorProfilePicture}
                      alt="User Avatar"
                      width={40}
                      height={40}
                      className="rounded-full w-10 h-10 object-cover border border-gray-300 dark:border-gray-600"
                    />
                    <div className="absolute bottom-0 right-0 translate-y-1/4 bg-white dark:bg-dark-primary rounded-full p-0.5 shadow-md">
                      <div className="w-4 h-4 flex items-center justify-center">
                        {renderIcon(n.type)}
                      </div>
                    </div>
                  </div>

                  {/* Content + Time + Actions */}
                  <div className="flex-1 flex flex-col">
                    {/* Username + Time */}
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sky-600 dark:text-gray-400 text-sm">
                        @{n?.sender?.username}
                      </p>
                      <span className="text-xs text-gray-400 dark:text-white whitespace-nowrap">
                        {timeAgo(n?.createdAt, locale)}
                      </span>
                    </div>

                    {/* Message */}
                    <span className="text-black dark:text-white text-sm">
                      {n?.message}
                    </span>

                    {/* SubText */}
                    {subText && (
                      <div className="text-[10px] text-gray-500 dark:text-gray-50 mt-1">
                        {isExpanded ? subText : subText?.slice(0, 80)}
                        {subText?.length > 80 && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setExpanded((prev) => ({
                                ...prev,
                                [n._id]: !isExpanded,
                              }));
                            }}
                            className="ml-1 text-xs text-blue-500 hover:underline"
                          >
                            {isExpanded
                              ? t("Main.ShowLess")
                              : t("Main.ShowMore")}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    {n?.requestStatus && (
                      <div className="flex gap-2 mt-2">
                        {n?.requestStatus === "pending" && (
                          <>
                            <button
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (!loadingMap[n._id]) {
                                  await handleApproved(
                                    n?.requestId,
                                    "accept",
                                    n?._id
                                  );
                                }
                              }}
                              disabled={loadingMap[n._id]}
                              className={`rounded-full px-4 py-1 text-xs text-white bg-[#8A1538] transition-colors ${
                                loadingMap[n._id]
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:bg-[#8A1538]/90"
                              }`}
                            >
                              {t("Main.Accept")}
                            </button>
                            <button
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (!loadingMap[n._id]) {
                                  await handleCancel(
                                    n?.requestId,
                                    "reject",
                                    n?._id
                                  );
                                }
                              }}
                              disabled={loadingMap[n._id]}
                              className={`rounded-full px-4 py-1 text-xs text-gray-700 bg-gray-200 transition-colors ${
                                loadingMap[n._id]
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:bg-gray-200/90"
                              }`}
                            >
                              {t("Main.Reject")}
                            </button>
                          </>
                        )}

                        {n?.requestStatus === "accepted" && (
                          <button
                            disabled
                            className="rounded-full px-4 py-1 text-xs text-white bg-[#8A1538] opacity-70 cursor-not-allowed"
                          >
                            {t("Main.Accepted")}
                          </button>
                        )}

                        {n?.requestStatus === "rejected" && (
                          <button
                            disabled
                            className="rounded-full px-4 py-1 text-xs text-gray-700 bg-gray-200 opacity-70 cursor-not-allowed"
                          >
                            {t("Main.Rejected")}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <NoData message={t("PopUp.NoNotifications")} />
        )}

        {isFetchingNextPage && <NotificationSkeleton />}
        {hasNextPage && <div ref={loaderRef} className="h-4" />}
      </div>
    </div>
  );
}
