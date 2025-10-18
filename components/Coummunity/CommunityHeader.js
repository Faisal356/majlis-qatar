"use client";

import { useState } from "react";
import { Users, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";

/**
 * Default Banner Component - renders when no image is available or on error
 */
const DefaultBannerImage = ({
  communityName = "Community",
  width = 1400,
  height = 380,
}) => {
  const t = useTranslations();
  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center"
      style={{ minHeight: height }}
    >
      {/* Dark Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-700 via-gray-800 to-gray-900" />

      {/* Subtle Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 20px,
            rgba(255,255,255,0.1) 20px,
            rgba(255,255,255,0.1) 40px
          )`,
        }}
      />

      {/* Dashed Border */}
      <div className="absolute inset-4 border-2 border-dashed border-gray-500 rounded-lg" />

      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <div className="text-4xl md:text-6xl text-gray-400 mb-3 md:mb-4">🏞️</div>
        <h2 className="text-lg md:text-2xl font-bold text-white mb-1 md:mb-2">
          {communityName}
        </h2>
        <p className="text-gray-300 text-xs md:text-sm">{t("Main.NoBaneer")}</p>
      </div>

      {/* Dimensions indicator */}
      <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 text-[10px] md:text-xs text-gray-300 font-mono bg-black/40 px-1.5 md:px-2 py-0.5 md:py-1 rounded">
        {width} × {height}
      </div>
    </div>
  );
};

/**
 * Community Header Component
 */
const CommunityHeader = ({ community }) => {
  const t = useTranslations();
  const locale = useLocale();

  // Fallback demo data
  const defaultCommunity = {
    name: "Tech Innovators Hub",
    bannerUrl: null,
    createdByProfile: null,
    CommunityMembers: {
      maxMembers: 1000,
      length: 847,
    },
    viewCount: 733,
  };

  const communityData = community || defaultCommunity;

  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [profileImageError, setProfileImageError] = useState(false);

  // Handle banner URL
  const getImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return url.startsWith("/") ? url : `/${url}`;
  };

  const shouldShowImage = communityData?.bannerUrl && !imageError;
  const bannerSrc = getImageSrc(communityData?.bannerUrl);
  const profileSrc = getImageSrc(communityData?.createdByProfile);

  return (
    <div className="w-full lg:p-4 py-2">
      <header className="relative w-full">
        <div className="relative w-full h-[220px] sm:h-[280px] md:h-[320px] lg:h-[380px] overflow-hidden rounded-lg lg:rounded-2xl shadow-sm">
          {shouldShowImage ? (
            <>
              {/* Loading skeleton */}
              {imageLoading && (
                <div className="absolute inset-0 bg-gray-800 animate-pulse flex items-center justify-center">
                  <div className="text-gray-400">{t("Main.LoadingBanner")}</div>
                </div>
              )}
              <img
                src={bannerSrc}
                alt={`${communityData?.name || "Community"} Banner`}
                className="w-full h-full object-cover"
                onError={() => {
                  setImageError(true);
                  setImageLoading(false);
                }}
                onLoad={() => setImageLoading(false)}
              />
            </>
          ) : (
            <DefaultBannerImage
              communityName={communityData?.name || "Community"}
              width={1400}
              height={380}
            />
          )}

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/10" />

          {/* Community Info */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 text-white">
              {/* Floating Card for Mobile */}
              <div className="bg-black/40 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-0 rounded-xl sm:rounded-none p-4 sm:p-0 flex items-center gap-3 sm:gap-4 shadow-md sm:shadow-none">
                {/* Profile Picture */}
                {profileSrc && !profileImageError ? (
                  <img
                    src={profileSrc}
                    alt={`${communityData?.name || "Community"} Profile`}
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-2 sm:border-4 border-white/20 shadow-lg"
                    onError={() => setProfileImageError(true)}
                  />
                ) : (
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-600 flex items-center justify-center border-2 sm:border-4 border-white/20 shadow-lg">
                    <Users className="w-6 h-6 sm:w-8 sm:h-8 text-gray-300" />
                  </div>
                )}

                {/* Community Details */}
                <div className="flex flex-col">
                  <h1 className="text-lg sm:text-xl lg:text-2xl font-bold drop-shadow-lg text-white">
                    {communityData?.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-gray-200 mt-1">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span className="text-xs sm:text-sm">
                        {formatCompactNumber(
                          communityData?.CommunityMembers?.length,
                          locale
                        )}{" "}
                        {t("Main.Members")}
                      </span>
                    </div>
                    {communityData?.viewCount && (
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">
                          {formatCompactNumber(
                            communityData.viewCount,
                            locale
                          )}{" "}
                          {t("Main.Views")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Banner Error */}
          {imageError && (
            <div className="absolute top-3 right-3 bg-red-500 text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold">
              {t("Main.BannerFail")}
            </div>
          )}
        </div>
      </header>
    </div>
  );
};

export default CommunityHeader;
