"use client";

import React, { useRef, useState, useEffect } from "react";
import Modal from "@/components/Modal/Modal";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { formatCompactNumber } from "@/lib/utils";

/**
 * @typedef {Object} SaveDraftPostProps
 * @property {boolean} show - Whether to show the modal
 * @property {Function} onClose - Function to call when modal is closed
 * @property {Function} CreatePostHandler - Function to handle post creation
 */

/**
 * Save draft confirmation modal component
 * @param {SaveDraftPostProps} props
 */
const SaveDraftPost = ({ show, onClose, CreatePostHandler,isDraftMode }) => {
  const [is_draft, setIsDraft] = useState(false);
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Modal
      show={show}
      maxWidth="2xl"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.Drafts")}
          <span className="text-base font-medium text-monsoon">{formatCompactNumber(4/200,locale)}</span>
        </h2>
      }
    >
      <div className="flex flex-col items-center justify-center px-5 pt-4 pb-8 text-center space-y-4">
        <Image src="/images/folder.svg" alt="pencil" width={160} height={160} />

        <p className="text-xl font-semibold text-black dark:text-white">
          {t("Main.SaveDraftsToPostwhenReady")}
        </p>

        <p className="text-gray-500 text-base max-w-[29rem]">
          {t("Main.WhenYouSaveDraft")}
        </p>

        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            type="submit"
            className="px-6 py-2 cursor-pointer rounded-full text-black bg-harp font-normal"
          >
            {t("Main.Cancel")}
          </button>
          <button
            type="button"
            onClick={(e)=>CreatePostHandler(true,e)}
            className="px-6 py-2 rounded-full bg-berry text-white font-normal"
          >
            {isDraftMode ? t("Main.Update"):t("Main.Save")}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SaveDraftPost;
