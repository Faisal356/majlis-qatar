"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Home,
  TrendingUp,
  Compass,
  FolderPlus,
  FileEdit,
  BookOpen,
  HelpCircle,
  Settings,
  ChevronDown,
  Star,
  PlusCircle,
  ShieldCheckIcon,
  ScrollText,
  IdCard,
  DatabaseIcon,
} from "lucide-react";
import HRLine from "@/components/common/HRLine";
import CreateCommunity from "@/components/Coummunity/CreateCommunity";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useAllMyCommunities } from "@/lib/queries/CommunityQueries";
import useAuthStore from "@/store/useAuthStore";
import clsx from "clsx";
import DefaultImage from "@/public/images/post.png";
import Image from "next/image";

const Sidebar = () => {
  const t = useTranslations();

  const [isCustomFeedOpen, setIsCustomFeedOpen] = useState(true);
  const [isResourcesOpen, setIsResourcesOpen] = useState(true);
  const [isCommunitiesOpen, setIsCommunitiesOpen] = useState(true);
  const [showCommunity, setShowCommunity] = useState(false);

  const local = useLocale();
  const pathname = usePathname();
  const strippedPath = pathname?.split("?")[0].replace(/\/+$/, "");

  const { data: user } = useAuthStore();
  const isLoggedIn = !!user?.email;

  const { data } = useAllMyCommunities(user?.id);
  const allCommunities = data?.pages?.flatMap((page) => page.items) || [];

  const getImageUrl = (url) => {
    if (!url) return DefaultImage;
    return url.startsWith("https")
      ? url
      : `${process.env.NEXT_PUBLIC_BASE_URL}${
          url.startsWith("/") ? "" : "/"
        }${url}`;
  };

  // Tooltip wrapper
  const WithTooltip = ({ children, tooltipText, color = "berry", trigger = "hover" }) => {
    const [visible, setVisible] = useState(false);
    const ref = useRef(null);
    const bgClass = color === "black" ? "bg-black" : "bg-berry";

    const toggleClick = () => {
      if (trigger === "click") {
        setVisible((v) => !v);
      }
    };

    // Hide tooltip on outside click
    useEffect(() => {
      if (trigger !== "click") return;
      const handleClickOutside = (e) => {
        if (ref.current && !ref.current.contains(e.target)) {
          setVisible(false);
        }
      };
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }, [trigger]);

    return (
      <div
        className="relative"
        ref={ref}
        onClick={(e) => {
          if (trigger === "click") {
            e.stopPropagation();
            toggleClick();
          }
        }}
      >
        <div className={trigger === "hover" ? "group relative" : ""}>
          {children}
          <div
            className={clsx(
              "absolute left-1/2 bottom-4 -translate-x-1/2 px-2 py-1 rounded text-white text-xs whitespace-nowrap z-[999999] transition-opacity",
              bgClass,
              trigger === "hover"
                ? "opacity-0 group-hover:opacity-100"
                : visible
                ? "opacity-100"
                : "opacity-0"
            )}
            role="tooltip"
          >
            {tooltipText}
          </div>
        </div>
      </div>
    );
  };

  const DisabledItem = ({ icon: Icon, label, tooltipKey }) => (
    <WithTooltip tooltipText={t(tooltipKey)} color="berry" trigger="click">
      <button
        type="button"
        className="flex items-center gap-2 px-4 py-2 rounded-lg opacity-60 cursor-not-allowed select-none w-full text-left"
        onClick={(e) => e.preventDefault()} // allow tooltip toggle but prevent navigation
      >
        <Icon size={20} />
        <span>{label}</span>
      </button>
    </WithTooltip>
  );

  return (
    <aside
      className="w-full bg-white dark:bg-dark-card-secondary max-h-[calc(100vh-48px)] min-h-screen overflow-y-auto shadow-r border-l border-r border-gray-200 dark:border-[#333333] scrollbar-hide"
      aria-label="Sidebar"
    >
      <div className="h-full px-3 pb-40 text-sm text-black dark:text-white">
        {/* ---------- MAIN NAV -------- */}
        <ul className="space-y-3 pt-4">
          <li>
            <Link
              href={`/${local}`}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150",
                strippedPath === `/${local}`
                  ? "bg-gray-200 dark:bg-[#2A3236] font-semibold"
                  : "hover:bg-gray-100 dark:hover:bg-[#2A3236]"
              )}
            >
              <Home size={20} />
              <span>{t("SideBar.Home")}</span>
            </Link>
          </li>
          <li>
            <Link
              href={`/popular`}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150",
                strippedPath === `${local}/popular`
                  ? "bg-gray-200 dark:bg-[#2A3236] font-semibold"
                  : "hover:bg-gray-100 dark:hover:bg-[#2A3236]"
              )}
            >
              <TrendingUp size={20} />
              <span>{t("SideBar.Popular")}</span>
            </Link>
          </li>
          <li>
            <Link
              href={`/communities/explore`}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150",
                strippedPath === `${local}/communities/explore`
                  ? "bg-gray-200 dark:bg-[#2A3236] font-semibold"
                  : "hover:bg-gray-100 dark:hover:bg-[#2A3236]"
              )}
            >
              <Compass size={20} />
              <span>{t("SideBar.Explore")}</span>
            </Link>
          </li>
        </ul>

        <HRLine height="h-[1px]" my="my-5" />

        {/* ---------- CUSTOM FEEDS ---------- */}
        <div>
          <button
            onClick={() => setIsCustomFeedOpen(!isCustomFeedOpen)}
            className="flex justify-between items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2A3236]"
          >
            <span className="text-sm font-semibold uppercase text-gray-400">
              {t("SideBar.CustomFeed")}
            </span>
            <ChevronDown
              size={16}
              className={clsx(
                "transition-transform",
                isCustomFeedOpen && "rotate-180"
              )}
            />
          </button>
          <div
            className={clsx(
              "overflow-hidden transition-all duration-300 ease-in-out",
              isCustomFeedOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <ul className="mt-2 space-y-3">
              <li>
                {isLoggedIn ? (
                  <Link
                    href={`/createpost`}
                    className={clsx(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150",
                      strippedPath === `${local}/createpost`
                        ? "bg-gray-200 dark:bg-[#2A3236] font-semibold"
                        : "hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                    )}
                  >
                    <FolderPlus size={20} />
                    {t("SideBar.CreateCustomFeed")}
                  </Link>
                ) : (
                  <DisabledItem
                    icon={FolderPlus}
                    label={t("SideBar.CreateCustomFeed")}
                    tooltipKey="LoginToCreateCustomFeed"
                  />
                )}
              </li>
              <li>
                {isLoggedIn ? (
                  <Link
                    href={`/draft`}
                    className={clsx(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150",
                      strippedPath === `${local}/draft`
                        ? "bg-gray-200 dark:bg-[#2A3236] font-semibold"
                        : "hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                    )}
                  >
                    <FileEdit size={20} />
                    {t("Main.Drafts")}
                  </Link>
                ) : (
                  <DisabledItem
                    icon={FileEdit}
                    label={t("Main.Drafts")}
                    tooltipKey="LoginToViewDrafts"
                  />
                )}
              </li>
            </ul>
          </div>
        </div>

        <HRLine height="h-[1px]" my="my-5" />

        {/* ---------- RESOURCES ---------- */}
        <div>
          <button
            onClick={() => setIsResourcesOpen(!isResourcesOpen)}
            className="flex justify-between items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2A3236]"
          >
            <span className="text-sm font-semibold uppercase text-gray-400">
              {t("SideBar.Resources")}
            </span>
            <ChevronDown
              size={16}
              className={clsx(
                "transition-transform",
                isResourcesOpen && "rotate-180"
              )}
            />
          </button>
          <div
            className={clsx(
              "transition-all duration-300 ease-in-out",
              isResourcesOpen ? "max-h-68 opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <ul className="mt-2 space-y-3">
              <li>
                <Link
                  href={`/about-us`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <BookOpen size={20} />
                  {t("SideBar.AboutMajlis")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/privacy-policy`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <ShieldCheckIcon size={20} />
                  {t("Auth.PrivacyPolicy")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/majlis-terms-and-conditions`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <ScrollText size={20} />
                  {t("SideBar.TermsCond")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/settings`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <IdCard size={20} />
                  {t("SideBar.Account")}
                </Link>
              </li>
                 <li>
                <Link
                  href={`/majlis-account-deletion-data-retention-policy`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <DatabaseIcon size={20} />
                  {t("SideBar.DataRetention")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/help`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                >
                  <HelpCircle size={20} />
                  {t("SideBar.Help")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <HRLine height="h-[1px]" my="my-5" />

        {/* ---------- MY COMMUNITIES ---------- */}
        <div>
          <button
            onClick={() => setIsCommunitiesOpen(!isCommunitiesOpen)}
            className="flex justify-between items-center w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2A3236]"
          >
            <span className="text-sm font-semibold uppercase text-gray-400">
              {t("SideBar.MyCommunities")}
            </span>
            <ChevronDown
              size={16}
              className={clsx(
                "transition-transform",
                isCommunitiesOpen && "rotate-180"
              )}
            />
          </button>
          <div
            className={clsx(
              "overflow-hidden transition-all duration-300 ease-in-out",
              isCommunitiesOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <ul className="mt-2 space-y-3">
              {/* + Create Community */}
              <li>
                {isLoggedIn ? (
                  <div
                    onClick={() => setShowCommunity(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                  >
                    <PlusCircle size={20} />
                    {t("SideBar.CreateCommunity")}
                  </div>
                ) : (
                  <DisabledItem
                    icon={PlusCircle}
                    label={t("SideBar.CreateCommunity")}
                    tooltipKey="LoginToCreateCommunity"
                  />
                )}
              </li>

              {/* Manage Communities */}
              <li>
                {isLoggedIn ? (
                  <Link
                    href={`/communities/requested`}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-[#2A3236]"
                  >
                    <Settings size={20} />
                    {t("SideBar.ManageCommunities")}
                  </Link>
                ) : (
                  <DisabledItem
                    icon={Settings}
                    label={t("SideBar.ManageCommunities")}
                    tooltipKey="LoginToManageComm"
                  />
                )}
              </li>

              {/* My Communities list (hover tooltips) */}
              {allCommunities.slice(0, 5).map((item, idx) => (
                <Link
                  key={idx}
                  href={`/communities/${item?.id}`}
                  className="flex mt-4 items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2A3236] transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden">
                      <Image
                        className="object-cover w-full h-full"
                        src={getImageUrl(item?.iconUrl)}
                        alt={item?.name || "Community"}
                        width={48}
                        height={48}
                      />
                    </div>
                    <WithTooltip tooltipText={item?.name} color="black" trigger="hover">
                      <span className="truncate whitespace-nowrap">
                        {item?.name?.length > 12
                          ? item?.name?.slice(0, 12) + "..."
                          : item?.name}
                      </span>
                    </WithTooltip>
                  </div>
                  <Star size={24} className="text-gray-500" />
                </Link>
              ))}

              {/* ✅ See All */}
              {isLoggedIn ? (
                <li>
                  <Link
                    href={`/communities/my-communities`}
                    className="w-full flex justify-center items-center py-2 mt-4 text-sm rounded-full border 
                       border-mercury dark:border-gray-400 
                       bg-white hover:bg-gray-100 
                       dark:bg-dark-card-secondary dark:hover:bg-dark-card-primary 
                       text-berry dark:text-white transition"
                  >
                    {t("Main.SeeAll")}
                  </Link>
                </li>
              ) : (
                <li>
                  <WithTooltip
                    tooltipText={t("LoginToSeeCommunities")}
                    color="berry"
                    trigger="click"
                  >
                    <button
                      type="button"
                      className="w-full flex justify-center items-center py-2 mt-4 text-sm rounded-full border border-mercury dark:border-gray-400 bg-white dark:bg-dark-card-secondary text-berry dark:text-white opacity-60 cursor-not-allowed"
                      onClick={(e) => e.preventDefault()}
                    >
                      {t("Main.SeeAll")}
                    </button>
                  </WithTooltip>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Create Community Modal */}
      <CreateCommunity
        OpenCommunity={showCommunity}
        setOpenCommunity={setShowCommunity}
      />
    </aside>
  );
};

export default Sidebar;
