import Link from "next/link";
import { memo, useState, useRef, useEffect } from "react";
import DefaultImage from "@/public/images/3.png";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  cancelCommunity,
  joinCommunity,
  leaveCommunity,
} from "@/services/CommunityService";
import { useLocale, useTranslations } from "next-intl";
import { useFunctions } from "@/hooks/useFunctions";
import { formatCompactNumber } from "@/lib/utils";
import DropDownItem from "../common/DropDownItem";
import useAuthStore from "@/store/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";

const ViewAllCommCard = memo(({ data, mine = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const descRef = useRef(null);
  const t = useTranslations();
  const locale = useLocale();
  const id = useAuthStore((state) => state?.data?.id);
  const [openDropdown, setOpenDropdown] = useState(null);

  useEffect(() => {
    const el = descRef.current;
    if (el) setIsTruncated(el.scrollHeight > el.clientHeight);
  }, [data?.description, isExpanded]);

  const {
    handleButtonClick,
    requested,
    isFollow,
    joinLoading,
    leaveLoading,
    deleteLoading,
    deletedCommunity,
  } = useFunctions({ community: data });

  return (
    <article className="show flex flex-col hover:dark:bg-dark-card-primary dark:bg-dark-card-secondary border-1 border-gray-200 dark:border-dark-secondary cursor-pointer p-3 rounded-xl group hover:bg-wisp">
      <div className="flex items-center justify-between">
        {/* Community link + info */}
        <Link
          href={`/communities/${data?.id}`}
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <Image
            src={
              data?.iconUrl?.startsWith("https")
                ? data?.iconUrl
                : data?.iconUrl
                  ? `${process.env.NEXT_PUBLIC_BASE_URL}${data?.iconUrl?.startsWith("/") ? "" : "/"
                  }${data?.iconUrl}`
                  : DefaultImage
            }
            alt={`${data?.name} icon`}
            width={48}
            height={48}
            className="rounded-full h-12 w-12"
          />
          <div className="group relative">
            <h3 className="font-medium text-[14px] text-primary dark:text-white truncate max-w-[160px]">
              {data?.name.length > 16
                ? `${data?.name.slice(0, 12)}...`
                : data?.name}
            </h3>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              {data?.name}
            </span>
            <p className="text-sm text-secondary dark:text-white">
              {formatCompactNumber(data?.followersCount, locale)}{" "}
              {t("Main.Members")}
            </p>
          </div>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Join / Requested / Joined button */}
          {data?.role !== "owner" && !mine && (
            id ? (
              <motion.button
                onClick={(e) => handleButtonClick(e)}
                disabled={joinLoading || leaveLoading}
                whileTap={{ scale: 0.95 }}
                animate={
                  isFollow
                    ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px #8A1538", "0 0 8px #8A1538", "0 0 0px #8A1538"] }
                    : data?.community_status === "private" && requested
                      ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px #FFC700", "0 0 8px #FFC700", "0 0 0px #FFC700"] }
                      : { scale: [1, 1.05, 1], boxShadow: ["0 0 0px #8A1538", "0 0 8px #8A1538", "0 0 0px #8A1538"] }
                }
                transition={{ duration: 0.6, ease: "easeOut" }}
                className={`text-[11px] rounded-full h-9 text-white min-w-fit px-4 transition-colors bg-[#8A1538] ${joinLoading || leaveLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#8A1538]/90"}`}
              >
                {isFollow
                  ? t("Main.Joined")
                  : data?.community_status === "private" && requested
                    ? t("Main.CancelRequest")
                    : t("Main.Join")}
              </motion.button>
            ) : (
              // Fancy tooltip for guests
              <div className="group relative">
                <motion.button
                  disabled
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-[11px] rounded-full h-9 px-4 bg-gray-400 text-white opacity-70 cursor-not-allowed"
                >
                  {t("Main.Join")}
                </motion.button>
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-berry text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  {t("Main.LoginToJoin")}
                  <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-l-transparent border-r-transparent border-t-berry"></div>
                </div>
              </div>
            )
          )}
          {/* Dropdown + Pending badge for "mine" communities */}
          {mine && (
            <div className="flex gap-2 items-center">
              {id && <DropDownItem
                deleted={t("Main.Delete")}
                deleteLoading={deleteLoading}
                deleteCommunity={deletedCommunity}
                mine={true}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />}
              {data?.pendingRequestCount > 0 && (
                <span className="bg-berry mb-6 text-white text-xs font-semibold px-2 py-0.5 rounded-full flex items-center justify-center min-w-[22px] h-5">
                  {formatCompactNumber(data?.pendingRequestCount, locale)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="pt-2">
        <p
          ref={descRef}
          className={`text-sm text-semi-primary dark:text-white break-words transition-all ${!isExpanded ? "line-clamp-2" : ""
            }`}
        >
          {data?.description}
        </p>
        {isTruncated && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#8A1538] dark:text-white underline text-xs font-medium cursor-pointer mt-1"
          >
            {isExpanded ? t("Main.ShowLess") : t("Main.ShowAll")}
          </button>
        )}
      </div>
    </article>
  );
});

ViewAllCommCard.displayName = "ViewAllCommCard";
export default ViewAllCommCard;
