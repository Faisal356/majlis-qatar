"use client";
import Error from "@/components/common/Error";
import { useRequestedCommunity } from "@/lib/queries/CommunityQueries";
import { useTranslations } from "next-intl";
import RequestedCommCard from "@/components/cards/RequestedCommCard";
import RequestedCommCardSkeleton from "@/components/skeletons/CommunitySkeletons/RequestedCommCardSkeleton";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

const RequestedCommunitiesPage = () => {
  const t = useTranslations();
  const {data:userData} = useAuthStore();

  const { data, error, isLoading } = useRequestedCommunity(userData?.id);
  const item = data?.data;

  if (error) return <Error>{error.message}</Error>;

  return (
    <main className="w-full mt-4 pt-2 pb-6">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          <h1 className="text-xl text-black dark:text-white font-semibold px-2">
            {t("SideBar.RequestedCommunities")}
          </h1>

          {isLoading ? (
            <RequestedCommCardSkeleton count={10} />
          ) : item?.length > 0 ? (
            <div
              className="grid grid-cols-1 gap-4"
              role="list"
              aria-label="Communities list"
            >
              {item.map((items, index) => (
                <RequestedCommCard
                  data={items}
                  community={items?.Community}
                  key={index + 1}
                />
              ))}
            </div>
          ) : (
            <NoData message={t("PopUp.NoRequestedCommunities")} />
          )}
        </div>
      </div>
    </main>
  );
};

export default RequestedCommunitiesPage;
