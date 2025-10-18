"use client";

import Image from "next/image";
import { useState } from "react";
import HRLine from "@/components/common/HRLine";
import Share from "@/components/icons/Share";
import Tools from "@/components/icons/Tools";
import Avatar from "@/components/icons/Avatar";
import Camera from "@/components/icons/Camera";
import PlusBlack from "@/components/icons/PlusBlack";
import { timeAgo } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import { MessageCircle, ThumbsDown, ThumbsUp } from "lucide-react";

export default function ProfileDropdown({ data, logoutHandler }) {
  const t = useTranslations();
  const locale = useLocale();

  // Collapsible section states for mobile
  const [showSettings, setShowSettings] = useState(false);
  const [showLinks, setShowLinks] = useState(false);
  const [showModerator, setShowModerator] = useState(false);
  const [showFeeds, setShowFeeds] = useState(false);

  // Responsive, modern section header
  const SectionHeader = ({ title, isOpen, toggle }) => (
    <button
      onClick={toggle}
      className="w-full flex justify-between items-center py-3 px-4 bg-gray-50 dark:bg-dark-card-primary rounded-2xl sm:rounded-lg shadow-sm dark:shadow-none text-sm sm:text-base font-semibold text-black dark:text-white hover:bg-gray-100 dark:hover:bg-dark-secondary transition-all duration-200"
    >
      <span>{title}</span>
      <span className="text-lg sm:text-xl font-bold select-none">
        {isOpen ? "−" : "+"}
      </span>
    </button>
  );

  return (
    <div className="w-full max-w-sm lg:max-w-md mx-auto lg:mx-0 bg-white dark:bg-dark-card-secondary shadow-md dark:shadow-none border border-[#f5f4f2] dark:border-dark-active-primary rounded-2xl lg:rounded-lg overflow-hidden">
      <div className="h-full overflow-y-auto custom-scrollbar">
        {/* Cover Image */}
        <div className="relative h-28 sm:h-24">
          <Image
            src="/images/post.png"
            alt="Cover"
            fill
            className="object-cover w-full h-full"
          />
          <button className="absolute z-10 cursor-pointer right-3 bottom-3 bg-white dark:bg-dark-active-primary p-1 rounded-full shadow-sm hover:scale-105 transition">
            <Camera />
          </button>
        </div>

        {/* User info & Share */}
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-black dark:text-white">
              {data?.username}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300">
              {timeAgo(data?.updatedAt, locale)}
            </p>
          </div>
          <button className="flex items-center gap-1 px-3 py-1.5 bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 rounded-full text-xs sm:text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
            <Share />
            {t("Main.Share")}
          </button>
        </div>

        {/* Stats */}
        <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold">
                {formatCompactNumber(3, locale)}
              </p>
              <ThumbsUp size={15} color="blue" />{" "}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold">
                {formatCompactNumber(15, locale)}
              </p>
              <ThumbsDown size={15} color="brown" />{" "}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold">
                {formatCompactNumber(10, locale)}
              </p>
              <MessageCircle size={15} color="red" />{" "}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold">
                {formatCompactNumber(2, locale)}
              </p>
              <Share size={15} color="green" />{" "}
            </div>
          </div>
        </div>

        <HRLine height="h-[2px]" my="my-2" />

        {/* Settings Section */}
        <div className="p-4 space-y-3">
          <SectionHeader
            title={t("SideBar.Settings")}
            isOpen={showSettings}
            toggle={() => setShowSettings(!showSettings)}
          />
          {showSettings && (
            <div className="space-y-4 mt-2">
              {/* Profile */}
              <div className="flex flex-col justify-betwee gap-2">
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <Image
                    src="/images/avt.png"
                    alt="profile"
                    width={30}
                    height={30}
                    className="rounded-full"
                  />
                  <div className="text-xs sm:text-sm">
                    <p className="text-black dark:text-white">
                      {t("Main.Profile.Profile")}
                    </p>
                    <p className="text-monsoon dark:text-gray-300">
                      {t("Main.Profile.CustomizeProfile")}
                    </p>
                  </div>
                </div>
                <button className="text-xs sm:text-sm bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 px-3 py-1.5 rounded-full font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  {t("Main.Profile.Profile")}
                </button>
              </div>

              {/* Avatar */}
              <div className="flex flex-col justify-between  gap-2">
                <div className="flex items-center gap-2">
                  <Avatar />
                  <div className="text-xs sm:text-sm">
                    <p className="text-black dark:text-white">
                      {t("Main.Profile.Avatar")}
                    </p>
                    <p className="text-monsoon dark:text-gray-300">
                      {t("Main.Profile.CustomizeStyle")}
                    </p>
                  </div>
                </div>
                <button className="text-xs sm:text-sm bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 px-3 py-1.5 rounded-full font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  {t("Main.Profile.StyleAvatar")}
                </button>
              </div>

              {/* Tools */}
              <div className="flex flex-col justify-between gap-2">
                <div className="flex items-center gap-2 pl-2">
                  <Tools />
                  <div className="text-xs sm:text-sm pl-2">
                    <p className="text-black dark:text-white">
                      {t("Main.Profile.Moderation")}
                    </p>
                    <p className="text-monsoon dark:text-gray-300">
                      {t("Main.Profile.ModerationTool")}
                    </p>
                  </div>
                </div>
                <button className="text-xs sm:text-sm bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 px-3 py-1.5 rounded-full font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  {t("Main.Profile.ModSetting")}
                </button>
              </div>
            </div>
          )}
        </div>

        <HRLine height="h-[2px]" my="my-2" />

        {/* Links Section */}
        <div className="p-4 space-y-3">
          <SectionHeader
            title={t("Main.Profile.Links")}
            isOpen={showLinks}
            toggle={() => setShowLinks(!showLinks)}
          />
          {showLinks && (
            <div className="mt-2 space-y-3">
              <button
                onClick={logoutHandler}
                className="w-full sm:w-auto py-2 px-4 bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 rounded-full text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                {t("Main.Profile.Logout")}
              </button>
              <button className="w-full flex gap-2 items-center justify-center bg-harp dark:bg-[#404040] border border-harp dark:border-gray-800 rounded-full py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                <PlusBlack size="16" />
                {t("Main.Profile.AddSocial")}
              </button>
            </div>
          )}
        </div>

        <HRLine height="h-[2px]" my="my-2" />

        {/* Moderator Section */}
        <div className="p-4 space-y-3">
          <SectionHeader
            title={t("Main.Profile.YouAre")}
            isOpen={showModerator}
            toggle={() => setShowModerator(!showModerator)}
          />
          {showModerator && (
            <div className="mt-2 flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/images/avt.png"
                  alt="Community"
                  width={32}
                  height={32}
                  className="rounded-full"
                />
                <div>
                  <p className="text-sm font-semibold">m/doctor</p>
                  <p className="text-xs text-monsoon dark:text-gray-300">
                    1.5K members
                  </p>
                </div>
              </div>
              <button className="border rounded-full text-xs sm:text-sm px-3 py-1 hover:bg-berry hover:text-white transition">
                {t("Main.Joined")}
              </button>
            </div>
          )}
        </div>

        <HRLine height="h-[2px]" my="my-2" />

        {/* Feeds Section */}
        <div className="p-4 space-y-3">
          <SectionHeader
            title={t("Main.Profile.FeedCreated")}
            isOpen={showFeeds}
            toggle={() => setShowFeeds(!showFeeds)}
          />
          {showFeeds && (
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/images/avt.png"
                  alt="Feed"
                  width={32}
                  height={32}
                  className="rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">Ali Ahmed</p>
                  <p className="text-xs text-monsoon dark:text-gray-300">
                    38 Communities
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
