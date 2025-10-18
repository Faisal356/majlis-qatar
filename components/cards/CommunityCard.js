import CirclePlus from "@/components/icons/CirclePlus";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import DefaultImage from "@/public/images/post.png";
import { useFunctions } from "@/hooks/useFunctions";
import { formatCompactNumber } from "@/lib/utils";
import useAuthStore from "@/store/useAuthStore";

const CommunityCard = ({
  item,
  hide = false,
  join = false,
  member = false,
  hideImg = false,
  textColor = "text-primary",
  my,
  trending,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const id = useAuthStore((state) => state?.data?.id);
  const { handleButtonClick, requested, isFollow, joinLoading, leaveLoading } =
    useFunctions({ item });

  const getImageUrl = (url) => {
    if (!url) return DefaultImage;
    return url.startsWith("https")
      ? url
      : `${process.env.NEXT_PUBLIC_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  return (
    <div className="flex items-center justify-between rounded-lg group p-2 hover:bg-wisp dark:hover:bg-dark-card-primary dark:bg-dark-card-secondary transition">
      {/* Community Link Block */}
      <Link
        href={`/communities/${item?.id}`}
        className="flex items-center space-x-3"
      >
        {!hideImg && (
          <div className="w-12 h-12 rounded-full overflow-hidden">
            <Image
              className="object-cover w-full h-full"
              src={getImageUrl(item?.iconUrl)}
              alt={item?.name || "Community"}
              width={48}
              height={48}
            />
          </div>
        )}
        <div className="space-y-0.5 group relative">
          <p
            className={`${textColor} dark:text-white group-hover:text-berry text-[13px] truncate`}
          >
            {item?.name?.length > 14
              ? item?.name?.slice(0, 15) + "..."
              : item?.name}
          </p>
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
            {item?.name}
          </span>
          {!member && (
            <p className="text-[10px] text-secondary dark:text-white">
              {my
                ? formatCompactNumber(item?.memberCount, locale)
                : trending
                  ? formatCompactNumber(item?.followCount, locale)
                  : formatCompactNumber(item?.followersCount, locale)}{" "}
              {t("Main.Members")}
            </p>
          )}
        </div>
      </Link>

      {/* Optional Badge */}
      {!hide && (
        <span className="bg-[#00AEFF] dark:text-white text-semi-primary text-xs px-2 py-0.5 rounded-full">
          19
        </span>
      )}

      {/* Join Button */}
      {/* ✅ Join Button */}
      {item?.role !== "owner" &&
        join &&
        (id ? (
          <button
            onClick={(e) => handleButtonClick(e)}
            disabled={joinLoading || leaveLoading}
            className={`flex flex-col items-center justify-center  
        ${
          joinLoading || leaveLoading
            ? "opacity-50 cursor-not-allowed"
            : "hover:text-[#8A1538]/90"
        }`}
          >
            <CirclePlus />
            <span className="text-[10px] text-monsoon dark:text-white">
              {isFollow
                ? t("Main.Joined")
                : item?.community_status === "private" && requested
                  ? t("Main.CancelRequest")
                  : t("Main.Join")}
            </span>
          </button>
        ) : (
          <div className="group relative flex flex-col items-center">
            <button
              disabled
              className="flex flex-col items-center justify-center opacity-70 cursor-not-allowed"
            >
              <CirclePlus />
              <span className="text-[10px] text-monsoon dark:text-white">
                {t("Main.Join")}
              </span>
            </button>
            {/* Tooltip with arrow */}
            <div className="absolute -top-10 -translate-x-1/4 px-2 py-1 rounded-md bg-berry text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {t("Main.LoginToJoin")}
              <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-berry"></div>
            </div>
          </div>
        ))}
    </div>
  );
};

export default CommunityCard;
