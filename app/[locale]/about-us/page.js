"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { AboutData } from "@/services/PageService";
import { useEffect, useState } from "react";

// 🧹 Utility: Clean TinyMCE HTML + decode entities
const cleanText = (text) => {
  if (!text) return "";
  const withoutTags = text.replace(/<[^>]*>/g, "").trim();
  const textArea =
    typeof window !== "undefined" ? document.createElement("textarea") : null;
  if (textArea) {
    textArea.innerHTML = withoutTags;
    return textArea.value.replace(/&[a-z#0-9]+;/gi, ""); // remove leftover encoded symbols
  }
  return withoutTags.replace(/&[a-z#0-9]+;/gi, "");
};

// 🔹 Feature item component
const FeatureItem = ({ content, title, icon }) => (
  <li className="flex gap-6 items-start">
    {icon && (
      <Image
        src={icon}
        alt={cleanText(title)}
        width={68}
        height={68}
        loading="lazy"
        className="rounded-xl"
      />
    )}
    <div className="space-y-1">
      <h4 className="text-2xl text-gun dark:text-white font-semibold">
        {cleanText(title)}
      </h4>
      <p className="font-normal text-liver dark:text-white">
        {cleanText(content)}
      </p>
    </div>
  </li>
);

// 🔹 Skeleton shimmer loader components
const SkeletonBox = ({ className }) => (
  <div
    className={`relative overflow-hidden rounded-lg bg-gray-300 dark:bg-gray-400 ${className}`}
  >
    <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 dark:via-gray-500/20 to-transparent" />
  </div>
);

const AboutSkeleton = () => (
  <main className="w-full mt-4 py-2">
    <div className="max-w-screen-lg mx-auto px-6">
      <div className="flex flex-col w-full space-y-6">
        {/* Skeleton Image + Text */}
        <section className="w-full flex flex-col">
          <div className="w-full flex flex-col lg:flex-row gap-6">
            <SkeletonBox className="h-[330px] w-[330px] rounded-3xl" />
            <div className="w-full flex-col justify-start lg:items-start items-center gap-8 inline-flex">
              <div className="w-full flex-col justify-start lg:items-start items-center gap-4 flex">
                <SkeletonBox className="h-8 w-2/3" />
                <SkeletonBox className="h-20 w-full" />
              </div>
            </div>
          </div>
        </section>

        {/* Skeleton Feature List */}
        <section>
          <ul className="space-y-4 md:space-y-10">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className="flex gap-6">
                <SkeletonBox className="h-[68px] w-[68px] rounded-xl" />
                <div className="space-y-2 w-full">
                  <SkeletonBox className="h-6 w-1/3" />
                  <SkeletonBox className="h-4 w-2/3" />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  </main>
);

const AboutUs = () => {
  const t = useTranslations();
  const [data, setData] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getAbout() {
      const res = await AboutData();
      if (res?.status === "success") {
        setData(res?.data);
      }
      setLoading(false);
    }
    getAbout();
  }, []);

  if (loading) return <AboutSkeleton />;

  return (
    <main className="w-full mt-4 py-2">
      <div className="max-w-screen-lg mx-auto px-6">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          {/* About Section */}
          <section className="w-full flex flex-col">
            <div className="w-full flex flex-col lg:flex-row gap-6">
              {data?.image && (
                <Image
                  className="lg:mx-0 mx-auto h-full rounded-3xl object-cover"
                  src={data?.image}
                  alt="About Us"
                  height={330}
                  width={330}
                  priority
                />
              )}
              <div className="w-full flex-col justify-start lg:items-start items-center gap-8 inline-flex">
                <div className="w-full flex-col justify-start lg:items-start items-center gap-4 flex">
                  <h1 className="text-gun dark:text-white text-4xl font-bold font-manrope leading-normal lg:text-start text-center">
                    {cleanText(data?.title)}
                  </h1>
                  <p className="text-liver dark:text-white text-base font-normal leading-relaxed lg:text-start text-justify">
                    {cleanText(data?.content)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Features / Meta List */}
          {data?.meta?.length > 0 && (
            <section>
              <ul className="space-y-4 md:space-y-10">
                {data.meta.map((feature, index) => (
                  <FeatureItem
                    key={`feature-${index}`}
                    title={cleanText(feature.title)}
                    content={cleanText(feature.content)}
                    icon={feature.icon}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  );
};

export default AboutUs;
