"use client";

import SettingItem from "@/components/common/SettingItem";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { TermsData } from "@/services/PageService";

// Skeleton shimmer box
const SkeletonBox = ({ className }) => (
  <div
    className={`relative overflow-hidden rounded-lg bg-gray-300 dark:bg-gray-400 ${className}`}
  >
    <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 dark:via-gray-500/20 to-transparent" />
  </div>
);

// Terms skeleton loader
const TermsSkeleton = () => (
  <div className="w-full mt-4 py-2">
    <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
      <div className="flex flex-col w-full space-y-6">
        <div className="w-full flex flex-col">
          <div className="w-full flex flex-col gap-4 md:gap-6">
            <SkeletonBox className="h-6 w-1/3 mb-4" />
            <SkeletonBox className="h-20 w-full" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-full">
                <SkeletonBox className="h-12 w-full" />
              </div>
            ))}
          </div>
        </div>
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
    async function getTerms() {
      const res = await TermsData();
      if (res?.status === "success") {
        setData(res?.data);
      }
      setLoading(false);
    }
    getTerms();
  }, []);

  if (loading) return <TermsSkeleton />;

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          <div className="w-full flex flex-col">
            <div className="w-full flex flex-col gap-4 md:gap-6">
              <h2 className="text-base font-semibold text-black dark:text-white mb-4">
                {data?.title}
              </h2>
              <p className="text-sm max-w-4xl text-gray-500 dark:text-white">
                {data?.content}
              </p>
              {data?.meta?.map((item, i) => (
                <div className="" key={i + 1}>
                  <Link href="#">
                    <SettingItem
                      label={item?.title}
                      textSize="text-lg"
                      value={item?.content}
                      icon={item?.icon}
                    />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Page;

// Tailwind shimmer CSS (add to globals.css if not defined):
// .animate-shimmer {
//   animation: shimmer 1.5s infinite;
//   background-size: 200% 100%;
// }
// @keyframes shimmer {
//   0% { background-position: -200% 0; }
//   100% { background-position: 200% 0; }
// }
