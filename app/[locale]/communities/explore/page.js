"use client";
import { useState, memo } from "react";
import ExploreCommCard from "@/components/cards/ExploreCommCard";
import SkeletonExploreSection from "@/components/skeletons/CommunitySkeletons/SkeletonExploreSection";
import Link from "next/link";
import { useTrendingCommunities } from "@/lib/queries/CommunityQueries";
import Error from "@/components/common/Error";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import NoData from "@/components/profile/NoData";
import useAuthStore from "@/store/useAuthStore";

// ---------------- Tab Component ----------------
const Tab = memo(({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`whitespace-nowrap text-sm px-4 py-1.5 rounded-full flex items-center gap-1 transition-colors ${
      active
        ? "bg-[#8A1538] text-white"
        : "bg-[#ededed] dark:bg-dark-active-secondary text-[#6e6e6e] dark:text-white hover:text-berry"
    }`}
    aria-pressed={active}
  >
    {icon}
    {label}
  </button>
));
Tab.displayName = "Tab";

// ---------------- Category Tabs ----------------
const CategoryTabs = memo(
  ({ categories, selectedCategoryId, onCategorySelect }) => {
    const t = useTranslations();
    return (
      <div className="w-full overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 min-w-fit px-2 py-2">
          <Tab
            label={t("Main.All")}
            active={selectedCategoryId === ""}
            onClick={() => onCategorySelect("")}
          />
          {categories?.map((cat) => (
            <Tab
              key={cat.categoryId}
              icon={cat.icon}
              label={cat.categoryName}
              active={selectedCategoryId === cat.categoryId}
              onClick={() => onCategorySelect(cat.categoryId)}
            />
          ))}
        </div>
      </div>
    );
  }
);
CategoryTabs.displayName = "CategoryTabs";

// ---------------- Community Section ----------------
const CommunitySection = memo(
  ({ title, items, selectedCategoryId, selectedCategoryData }) => {
    const t = useTranslations();

    if (!items || items.length === 0) return null;

    return (
      <section className="space-y-2">
        <div className="flex justify-between items-center">
          <h2 className="text-xl text-black dark:text-white font-semibold">
            {title}
          </h2>
          <Link
            href={{
              pathname:
                selectedCategoryData &&
                selectedCategoryData.categoryName === title
                  ? `/communities/viewAll/byCategory`
                  : `/communities/viewAll/${title}`,
              query:
                selectedCategoryData &&
                selectedCategoryData.categoryName === title
                  ? { categoryId: selectedCategoryId }
                  : {},
            }}
            className="text-gray-400 dark:text-white cursor-pointer text-sm transition-colors"
          >
            {t("Main.ShowAll")}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => (
            <ExploreCommCard key={i} data={item} />
          ))}
        </div>
      </section>
    );
  }
);
CommunitySection.displayName = "CommunitySection";

// ---------------- Main Page ----------------
const ExploreCommunitiesPage = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); // 🔹 search state
  const { data, error, isLoading } = useTrendingCommunities();
  const t = useTranslations();

  if (error) return <Error>{error?.message}</Error>;

  const { byCategory = [], ForYou = [], Trending = [] } = data?.data || {};

  const selectedCategoryData = byCategory.find(
    (cat) => cat.categoryId === selectedCategoryId
  );

  const filteredCommunities = selectedCategoryData?.communities || [];

  // 🔹 filter function
  const filterBySearch = (list) =>
    list.filter((item) =>
      item?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // 🔹 collect all items for "no results" check
  const allCommunities =
    selectedCategoryId === ""
      ? [...Trending, ...ForYou, ...byCategory.flatMap((cat) => cat.communities)]
      : filteredCommunities;

  const hasResults = filterBySearch(allCommunities)?.length > 0;

  return (
    <div className="w-full mt-2 pt-2 pb-6">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        <div className="flex flex-col w-full space-y-3">
          <h1 className="text-xl text-black dark:text-white font-semibold px-2">
            {t("Main.ExploreCommunities")}
          </h1>

          {/* 🔹 Search Input */}
          <div className="relative px-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Main.SearchCommunities")}
              className="w-full px-4 py-2 rounded-full border border-gray-300 dark:border-dark-secondary dark:bg-dark-secondary dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8A1538]"
            />
            <Search
              className="absolute ltr:right-6 rtl:left-6 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
          </div>

          {/* Tabs */}
          {!isLoading ? (
            <CategoryTabs
              categories={byCategory}
              selectedCategoryId={selectedCategoryId}
              onCategorySelect={setSelectedCategoryId}
            />
          ) : (
            <SkeletonExploreSection title={t("Main.TrendingQatar")} count={6} />
          )}

          {/* Community Sections */}
          {!isLoading ? (
            hasResults ? (
              <>
                {selectedCategoryId === "" ? (
                  <>
                    {Trending.length > 0 && (
                      <CommunitySection
                        title={t("Main.Trending")}
                        items={filterBySearch(Trending)}
                      />
                    )}
                    {ForYou.length > 0 && (
                      <CommunitySection
                        title={t("Main.ForYou")}
                        items={filterBySearch(ForYou)}
                      />
                    )}
                    {byCategory.map((cat, index) => (
                      <CommunitySection
                        key={index}
                        title={cat.categoryName}
                        items={filterBySearch(cat.communities)}
                        selectedCategoryId={cat.categoryId}
                        selectedCategoryData={cat}
                      />
                    ))}
                  </>
                ) : (
                  <CommunitySection
                    title={selectedCategoryData?.categoryName || ""}
                    items={filterBySearch(filteredCommunities)}
                    selectedCategoryId={selectedCategoryId}
                    selectedCategoryData={selectedCategoryData}
                  />
                )}
              </>
            ) : (
               <NoData message={t("PopUp.NoCategoryCommunities")}/>
            )
          ) : (
            <SkeletonExploreSection title={t("Main.Communities")} count={6} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ExploreCommunitiesPage;
