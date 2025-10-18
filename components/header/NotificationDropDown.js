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
  UserMinus,
  Reply,
  X,
  Filter,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useNotificationsWithRead } from "@/hooks/useNotificationWithRead";
import Dropdown from "../FormControls/Dropdown";
import NoData from "../profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const NotificationSkeleton = () => (
  <div className="flex items-start gap-3 p-3 bg-white dark:bg-dark-card-secondary rounded-sm animate-pulse">
    <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-full" />
    <div className="flex-1 space-y-2">
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-2/3"></div>
      <div className="h-2 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-12"></div>
  </div>
);

export default function NotificationDropDown({ hideAll, filter, setFilter }) {
  const t = useTranslations();
  const locale = useLocale();
  const { data: userData } = useAuthStore();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState({});

  const statusOptions = [
    {
      value: "read",
      label: t("Main.Notifications.Read"),
      icon: <CheckCircle className="text-green-500 w-4 h-4" />,
    },
    {
      value: "unread",
      label: t("Main.Notifications.UnRead"),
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
    const hasNewUnread = notifications.some((n) => !n.isRead);
    if (hasNewUnread && audioRef.current) {
      audioRef.current.play();
      if (typeof window !== "undefined" && navigator.vibrate) {
        navigator.vibrate([200]);
      }
    }
  }, [notifications]);

  const selectedStatus = statusOptions.find((o) => o.value === filter.status);
  const selectedType = typeOptions.find((o) => o.value === filter.type);

  return (
    <div className="bg-white dark:bg-dark-card-primary z-[40] lg:w-96 w-78 max-h-[600px] overflow-y-auto shadow-custom rounded-lg absolute ltr:-right-6 rtl:-left-6 top-13 border border-gray-200 dark:border-[#3F3F3F]">
      <audio ref={audioRef} src="/notification.wav" preload="auto" />

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-[#3F3F3F]">
        <span className="font-semibold text-lg flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500 dark:text-white" />
          {t("Main.Notifications.Notifications")}
        </span>
        <button
          onClick={() => markAllAsRead(notifications.map((n) => n._id))}
          className="text-sm text-blue-500 hover:underline"
        >
          {t("Main.Notifications.MarkAll")}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-2">
        {/* Mobile toggle */}
        <div className="sm:hidden px-3 py-2">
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
        <div className="flex flex-wrap gap-2 mt-2 px-3">
          {selectedStatus && (
            <span className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
              {selectedStatus.icon}
              {selectedStatus.label}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => setFilter((prev) => ({ ...prev, status: "" }))}
              />
            </span>
          )}
          {selectedType && (
            <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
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
      <div className="space-y-4 px-2 py-1">
        {isLoading ? (
          Array(4)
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
                  {/* Avatar */}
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

                  {/* Content */}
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
                        {isExpanded ? subText : subText?.slice(0, 50)}
                        {subText?.length > 50 && (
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

                    {/* Actions inline */}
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

      {/* See all */}
      <div className="flex justify-center p-4 w-full border-t border-gray-200 dark:border-[#3F3F3F]">
        <Link
          href="/notifications"
          onClick={hideAll}
          className="bg-mercury text-center w-full sm:w-3/4 hover:bg-gray-300 text-black text-sm font-semibold rounded-full px-6 py-2"
        >
          {t("Main.Notifications.SeeAll")}
        </Link>
      </div>
    </div>
  );
}
