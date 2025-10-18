"use client";

import { memo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { toast } from "react-toastify";

import CommunityCard from "@/components/cards/CommunityCard";
import HRLine from "@/components/common/HRLine";
import Error from "@/components/common/Error";
import DraftListSkeleton from "@/components/skeletons/PostSkeleton/DraftListSkeleton";
import { useLocale, useTranslations } from "next-intl";
import { deleteDraft, resumeDraft } from "@/services/PostService";
import { timeAgo } from "@/lib/utils";
import { useDrfatList as useDraftList } from "@/lib/queries/PostQueries";
import useGlobalStore from "@/store/useGlobalStore";
import Loader from "@/components/common/Loader";
import { formatCompactNumber } from "@/lib/utils";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const DraftPage = memo(() => {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const setDraftData = useGlobalStore((state) => state.setDraftData);
  const {data:userData} = useAuthStore();

  // ✅ Track loading per item
  const [editLoadingId, setEditLoadingId] = useState(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);

  const { data, error, isLoading } = useDraftList(userData?.id);

  const handleResumeDraft = async (id) => {
    setEditLoadingId(id);
    try {
      const res = await resumeDraft(id);
      if (res?.status === "success") {
        setDraftData(res?.data?.post);
        router.push(`/${locale}/createpost`);
      }
    } catch (error) {
      toast.error(error.message);
      console.error(error);
    } finally {
      setEditLoadingId(null);
    }
  };

  const handleRemoveDraft = async (id) => {
    setDeleteLoadingId(id);
    try {
      const res = await deleteDraft(id);
      if (res?.status === "success") {
        toast.success(res?.message);
        queryClient.setQueryData(["draftLists"], (oldData) => ({
          ...oldData,
          data: oldData?.data?.filter((item) => item._id !== id),
        }));
      }
    } catch (error) {
      toast.error(error.message);
      console.error(error);
    } finally {
      setDeleteLoadingId(null);
    }
  };

  if (error) {
    return <Error>{error?.response?.data?.message}</Error>;
  }

return (
  <div className="w-full mt-4">
    <div className="max-w-screen-lg mx-auto">
      <div className="flex flex-col w-full space-y-6">
        {isLoading ? (
          <DraftListSkeleton />
        ) : data?.data?.length > 0 ? (
          data?.data.map((item) => (
            <div key={item._id} className="space-y-3">
              <div className="flex justify-between items-center gap-2">
                <CommunityCard
                  item={item}
                  hide={true}
                  textColor="text-berry font-semibold"
                />
                <div className="text-xs text-right space-y-1">
                  <p className="text-monsoon dark:text-white">
                    {timeAgo(item?.createdAt, locale)}
                  </p>
                  <p className="text-[11px] text-liver dark:text-white">
                    {t("Main.DraftReplyTheTopic")}
                  </p>
                </div>
              </div>

              <p className="lg:text-base text-sm text-liver dark:text-white">
                {item?.title ||
                  "Lets highlight the place today where one can get the best Qatari food."}
              </p>

              <div className="flex flex-col lg:flex-row gap-2 justify-between items-center">
                {/* ✅ Resume Draft Button */}
                <button
                  onClick={() => handleResumeDraft(item._id)}
                  disabled={!!editLoadingId}
                  className="flex items-center justify-center disabled:cursor-not-allowed gap-3 text-sm px-3 py-1.5 bg-dawn dark:bg-[#404040] rounded transition-colors"
                  aria-label={t("Main.ResumeDraft")}
                >
                  {editLoadingId === item._id ? (
                    <Loader spinnerColor="border-black" spinnerSize="w-4 h-4" />
                  ) : (
                    <>
                      <Image
                        src="/images/pencil.svg"
                        alt="Edit"
                        width={12}
                        height={12}
                        className="dark:filter dark:invert dark:brightness-0 brightness-100"
                      />
                      <span>{t("Main.ResumeDraft")}</span>
                    </>
                  )}
                </button>

                {/* ✅ Delete Draft Button */}
                <button
                  onClick={() => handleRemoveDraft(item._id)}
                  disabled={!!deleteLoadingId}
                  className="flex items-center justify-center disabled:cursor-not-allowed gap-3 text-sm px-3 py-1.5 bg-dawn dark:bg-[#404040] rounded transition-colors"
                  aria-label={t("Main.RemoveDraft")}
                >
                  {deleteLoadingId === item._id ? (
                    <Loader spinnerColor="border-black" spinnerSize="h-4 w-4" />
                  ) : (
                    <>
                      <Image
                        src="/images/cross.svg"
                        alt="Remove"
                        width={12}
                        height={12}
                        className="dark:filter dark:invert dark:brightness-0 brightness-100"
                      />
                      <span>{t("Main.RemoveDraft")}</span>
                    </>
                  )}
                </button>
              </div>
              <HRLine />
            </div>
          ))
        ) : (
          <NoData message={t("Main.NoDraftsFound")} />
        )}
      </div>
    </div>
  </div>
);
});

DraftPage.displayName = "DraftPage";

export default DraftPage;
