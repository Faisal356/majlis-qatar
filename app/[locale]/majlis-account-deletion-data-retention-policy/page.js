"use client";

import SettingItem from "@/components/common/SettingItem";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AccountDeletion, TermsCondData } from "@/services/PageService";

// Utility function to clean HTML tags and encoded symbols
const cleanText = (text) => {
  if (!text) return "";
  const withoutTags = text.replace(/<[^>]*>/g, "").trim();
  const textArea = typeof window !== "undefined" ? document.createElement("textarea") : null;
  if (textArea) {
    textArea.innerHTML = withoutTags;
    return textArea.value.replace(/&[a-z#0-9]+;/gi, ""); // remove any remaining encoded entities
  }
  // Fallback for SSR
  return withoutTags.replace(/&[a-z#0-9]+;/gi, "");
};

// Skeleton shimmer box
const SkeletonBox = ({ className }) => (
  <div
    className={`relative overflow-hidden rounded-lg bg-gray-300 dark:bg-gray-400 ${className}`}
  >
    <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 dark:via-gray-500/20 to-transparent" />
  </div>
);

const AccountDeletionSkeleton = () => (
  <div className="w-full mt-4 py-2">
    <div className="max-w-screen-lg mx-auto px-4">
      <div className="flex flex-col space-y-6">
        <SkeletonBox className="h-6 w-1/3 mb-4" />
        <SkeletonBox className="h-20 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBox key={i} className="h-12 w-full" />
        ))}
      </div>
      <Footer />
    </div>
  </div>
);

const Page = () => {
  const t = useTranslations();
  const [data, setData] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getAccountRetention() {
      const res = await AccountDeletion();
      if (res?.status === "success") {
        setData(res?.data);
      }
      setLoading(false);
    }
    getAccountRetention();
  }, []);

  if (loading) return <AccountDeletionSkeleton />;

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-screen-lg mx-auto px-4">
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col gap-4 md:gap-6">
            <h2 className="text-base font-semibold text-black dark:text-white mb-2">
              {cleanText(data?.title)}
            </h2>

            <p className="text-sm max-w-4xl text-gray-500 dark:text-white leading-relaxed">
              {cleanText(data?.content)}
            </p>

            {data?.meta?.map((item, i) => (
              <div key={i}>
                <Link href="#">
                  <SettingItem
                    label={cleanText(item?.title)}
                    textSize="text-lg"
                    value={cleanText(item?.content)}
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Page;
