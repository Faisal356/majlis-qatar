import React, { useState } from "react";
import SearchBar from "@/components/header/SearchBar";
import { useTranslations } from "next-intl";
import { v4 as uuidv4 } from "uuid";

// const MAX_TOPICS = 3;

// const categories = {
//   "Anime & Cosplay": ["Anime & Manga", "Cosplay"],
//   Art: ["Performing Arts", "Architecture", "Art", "Film Making", "Digital Art"],
//   "Business & Finance": [
//     "Personal Finance",
//     "Crypto",
//     "Economics",
//     "Business News & Discussion",
//     "Deals & Marketplace",
//     "Startups & Entrepreneurship",
//     "Real Estate",
//     "Stocks & Investing",
//   ],
//   "Collectibles & Other Hobbies": [
//     "Model Building",
//     "Collectibles",
//     "Other Hobbies",
//     "Toys",
//   ],
// };

// Generate array of tag objects with id, tag name, and category
// const tagArray = Object.entries(categories)
//   .flatMap(([category, tags]) =>
//     tags.map((tag) => ({
//       id: uuidv4(),
//       tag,
//       category,
//     }))
//   );

const SelectTopics = ({ data,setFormData }) => {
  const t = useTranslations();
  const [selected, setSelected] = useState([]);

  const toggleTag = (tagId) => {
    if (selected.includes(tagId)) {
      const updated = selected.filter((id) => id !== tagId);
      setSelected(updated);
      setFormData((prev) => ({ ...prev, tags: updated }));
    } else{
      const updated = [...selected, tagId];
      setSelected(updated);
      setFormData((prev) => ({ ...prev, tags: updated }));
    }
  };

  const isSelected = (tagId) => selected.includes(tagId);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{t("Main.AddTopics")}</h2>
      <p className="text-sm text-monsoon">{t("Main.AddUpYourCommunity")}</p>

      <div className="flex items-center gap-6">
        <div className="w-full space-y-4">
          <SearchBar placeholder={t("Main.FilterTopics")} />
        </div>
      </div>

      <p className="font-semibold text-base">
        {t("Main.SelectTopic")}
      </p>

      {data?.categories?.length > 0 && data?.categories?.map((item, index) => (
        <div key={index+1}>
          <p className="text-sm font-semibold mb-2">{item?.name}</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {item?.topics?.map((tags,i) => {
              return (
                <button
                  key={tags?.id}
                  type="button"
                  onClick={() => toggleTag(tags?.id)}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${
                    isSelected(tags?.id)
                      ? "bg-[#8A1538] text-white border-[#8A1538]"
                      : "bg-[#EFEFEF] dark:bg-[#404040] text-[#969696] hover:bg-gray-200"
                  }`}
                >
                  {tags?.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SelectTopics;
