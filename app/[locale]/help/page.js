"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

const page = () => {
  const t = useTranslations();
  const [selected, setSelected] = useState("Qatar");

  const options = [
    "Use approximate location (based on IP)",
    "No location specified",
    "Qatar",
    "Pakistan",
    "Egypt",
  ];
  return (
    <div className="w-full mt-4 py-6">
      <div className="max-w-screen-lg mx-auto">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-black dark:text-white">{t("Main.Help")}</h2>
                <p className="text-sm max-w-4xl text-gray-500 dark:text-white">
                  {t("Main.General.LocationCustomizationDescription")}
                </p>
                <p className="text-blue-500">
                  <a>
                    {t("Main.General.LearnHowMajlisUsesLocationCustomization")}
                  </a>
                </p>
              </div>
              <Link href="/settings">
                <Image
                  className="cursor-pointer"
                  src="/images/crossgrey.svg"
                  alt="cross"
                  width={36}
                  height={36}
                />
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-end">
            <div className="flex items-center gap-4 mt-10">
              <button className="rounded-full text-base font-normal px-4 py-1.5 bg-harp text-black">
                {t("Main.Cancel")}
              </button>
              <button className="rounded-full text-base text-white px-4 py-1.5 font-normal bg-berry">
                {t("Main.Save")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;
