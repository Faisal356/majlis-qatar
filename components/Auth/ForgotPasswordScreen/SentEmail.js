import React, { use } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
const SentEmail = ({ onNext, onBack }) => {
  const t = useTranslations();
  return (
    <>
      <button
        onClick={onBack}
        className="absolute left-4 right-4 top-4 cursor-pointer"
      >
        <Image src="/images/back.svg" alt="back" width={32} height={32} />
      </button>
      <div className="flex flex-col items-center w-full px-12 py-8 text-center space-y-8">
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-black dark:text-white">
            {t("Auth.CheckYourInbox")}
          </h2>
          <p className="text-[#888888] dark:text-white text-sm text-center">
            {t("Auth.AnEmailWithLinkResetYourPassword")}t
          </p>
        </div>

        <div className="flex items-center justify-center flex-col gap-3 w-full">
          <Image
            src="/images/sent-email.svg"
            alt="sent email"
            width={120}
            height={120}
          />
        </div>
        <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mt-2">
          <span>{t("Auth.DidNotGetEmail")}</span>
          <a
            href="#"
            onClick={onNext}
            className="text-black dark:text-white font-medium hover:underline"
          >
            {t("Auth.Reset")}
          </a>
        </p>
      </div>
    </>
  );
};
export default SentEmail;
