"use client";

import { useState } from "react";
import {
  RocketIcon,
  ArrowUpIcon,
  SparklesIcon,
  SwordsIcon,
  Trash2Icon,
  ChevronDown,
} from "lucide-react"; // Or your icon lib
import { useTranslations } from "next-intl";

const SortDropdown = ({ selected, setSelected }) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const sortOptions = [
    { label: t("Main.Best"), icon: RocketIcon },
    { label: t("Main.Top"), icon: ArrowUpIcon },
    { label: t("Main.Now"), icon: SparklesIcon },
    { label: t("Main.Controversial"), icon: SwordsIcon },
    { label: t("Main.Old"), icon: Trash2Icon },
  ];

  const handleSelect = (option) => {
    setSelected(option);
    setOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-sm text-wenge dark:text-white hover:text-berry dark:hover:text-gray-400"
      >
        {t("Main.SortBy")}: <span className="font-semibold">{selected}</span>
        <ChevronDown className="w-4 h-4 ml-1" />
      </button>

      {open && (
        <div className="absolute mt-2 w-44 bg-white dark:bg-dark-card-secondary border border-iron dark:border-dark-card-primary rounded-xl shadow-lg py-2">
          <div className="px-4 py-1 text-xs text-black dark:text-white">{t("Main.SortBy")}</div>
          {sortOptions.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => handleSelect(label)}
              className={`flex items-center gap-3 px-4 py-2 text-sm w-full text-left transition
                ${
                  selected === label
                    ? "bg-berry dark:bg-dark-active-primary text-white dark:text-white"
                    : "text-black dark:text-white hover:bg-rock hover:dark:bg-dark-card-primary hover:text-black"
                }
              `}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
export default SortDropdown;
