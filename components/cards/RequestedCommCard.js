import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import DefaultImage from "@/public/images/3.png";
import { toast } from "react-toastify";
import { approvedCommunity, cancelCommunity } from "@/services/CommunityService";
import { useLocale, useTranslations } from "next-intl";
import { timeAgo } from "@/lib/utils";

const RequestedCommCard = memo(({ data, community }) => {
  const t = useTranslations();
  const [status, setStatus] = useState(data?.status); // pending | accepted | canceled
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const descRef = useRef(null);
  const locale = useLocale();

  const handleApproved = async (id) => {
    if (loading) return;
    setLoading(true);
    const prevStatus = status;
    setStatus("accepted");
    try {
      const res = await approvedCommunity(id);
      if (res?.status !== "success") throw new Error("Approval failed");
    } catch {
      toast.error(t("PopUp.FailApprove"));
      setStatus(prevStatus);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (loading) return;
    setLoading(true);
    const prevStatus = status;
    setStatus("canceled");
    try {
      const res = await cancelCommunity(id);
      if (res?.status !== "success") throw new Error("Cancel failed");
    } catch {
      toast.error(t("PopUp.FailRejected"));
      setStatus(prevStatus);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const el = descRef.current;
    if (el) {
      setIsTruncated(el.scrollHeight > el.clientHeight);
    }
  }, [community?.description, isExpanded]);

  return (
    <article className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-6 flex-1 bg-white p-4 rounded-2xl shadow-sm hover:dark:bg-dark-card-primary dark:bg-dark-card-secondary border border-gray-200 dark:border-dark-secondary hover:bg-wisp transition-colors mb-3">
      {/* Left side: Logo + text */}
      <div className="flex items-start sm:items-center gap-3 w-full sm:w-auto">
        <Image
          src={
            community?.iconUrl?.startsWith("https")
              ? community?.iconUrl
              : community?.iconUrl
                ? `${process.env.NEXT_PUBLIC_BASE_URL}${community?.iconUrl.startsWith("/") ? "" : "/"}${community?.iconUrl}`
                : DefaultImage
          }
          alt={`${community?.name} icon`}
          width={48}
          height={48}
          className="rounded-full h-12 w-12 object-cover flex-shrink-0"
        />
        <div className="flex flex-col">
          <p className="text-sm flex flex-wrap gap-1">
            <span className="text-[#8A1538] font-semibold break-all">
              <span>@</span>{data?.requestedUserName}
            </span>{" "}
            {t("Main.SentRequestToJoin")}{" "}
            <span className="font-semibold">{community?.name}</span>
          </p>
          <p className="text-gray-500 text-xs mt-1">
            {timeAgo(data?.createdAt, locale)}
          </p>
        </div>
      </div>
      {/* Right side: Action buttons */}
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        {status === "pending" && (
          <>
            <button
              onClick={(e) => {
                e.preventDefault();
                handleApproved(data?.id);
              }}
              disabled={loading}
              className={`rounded-full px-5 py-1.5 w-full sm:w-auto whitespace-nowrap text-sm text-white bg-[#8A1538] transition-colors
          ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#8A1538]/90"}`}
            >
              {t("Main.Accept")}
            </button>

            <button
              onClick={(e) => {
                e.preventDefault();
                handleCancel(data?.id);
              }}
              disabled={loading}
              className={`rounded-full px-5 py-1.5 w-full sm:w-auto whitespace-nowrap text-sm text-gray-700 bg-gray-100 transition-colors
          ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"}`}
            >
              {t("Main.Reject")}
            </button>
          </>
        )}

        {status === "accepted" && (
          <button
            disabled
            className="rounded-full px-5 py-1.5 w-full sm:w-auto whitespace-nowrap text-sm text-white bg-[#8A1538] opacity-70 cursor-not-allowed"
          >
            {t("Main.Accepted")}
          </button>
        )}

        {status === "canceled" && (
          <button
            disabled
            className="rounded-full px-5 py-1.5 w-full sm:w-auto whitespace-nowrap text-sm text-gray-700 bg-gray-100 opacity-70 cursor-not-allowed"
          >
            {t("Main.Rejected")}
          </button>
        )}
      </div>

    </article>
  );
});

RequestedCommCard.displayName = "RequestedCommCard";
export default RequestedCommCard;
