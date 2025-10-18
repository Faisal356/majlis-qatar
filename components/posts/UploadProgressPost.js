"use client";

import React from "react";
import Modal from "@/components/Modal/Modal";
import Link from "next/link";
import {
  Upload,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Video,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatCompactNumber, formatFileSize } from "@/lib/utils"; // <-- use helper

const UploadProgressPost = ({ show, onClose, uploads, isUploading }) => {
  const t = useTranslations();
  const locale = useLocale();

  const getTypeIcon = (type) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-4 h-4 text-blue-500" />;
      case "video":
        return <Video className="w-4 h-4 text-purple-500" />;
      default:
        return <Upload className="w-4 h-4 text-gray-500" />;
    }
  };

  const mediaUploads = uploads.filter(
    (upload) => upload.type === "image" || upload.type === "video"
  );

  const overallProgress =
    mediaUploads.length > 0
      ? mediaUploads.reduce((sum, upload) => sum + upload.progress, 0) /
        mediaUploads.length
      : 0;

  const allCompleted =
    mediaUploads.length > 0 &&
    mediaUploads.every((upload) => upload.status === "completed");

  const hasErrors = mediaUploads.some((upload) => upload.status === "error");

  return (
    <Modal
      show={show}
      maxWidth="2xl"
      onClose={onClose}
      modalTitle={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-bold text-black dark:text-white">
            {isUploading
              ? t("Main.UploadingPost")
              : allCompleted
              ? t("Main.UploadComplete")
              : t("Main.UploadStatus")}
          </h2>
        </div>
      }
    >
      <div className="p-6 space-y-6">
        {/* Global Progress Bar */}
        {mediaUploads.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-700 dark:text-white">
                {t("Main.UploadProgress")}
              </span>
              <span className="text-gray-500 dark:text-gray-50">
                {formatCompactNumber(Math.round(overallProgress), locale)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-dark-active-primary rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  hasErrors
                    ? "bg-red-500"
                    : allCompleted
                    ? "bg-green-500"
                    : "bg-blue-500"
                }`}
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* File List */}
        {mediaUploads.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-gray-600 dark:text-white font-medium">
              {t("Main.FilesUpload")}:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-50">
              {mediaUploads.map((upload) => (
                <li key={upload.id} className="flex items-center gap-2">
                  {getTypeIcon(upload.type)}
                  <span>{upload.name}</span>
                  <span className="ml-auto text-xs text-gray-400 dark:text-gray-50">
                    {upload.size
                      ? formatFileSize(upload.size, locale) // ✅ use helper here
                      : t("Main.UnknownSize")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Status Message */}
        <div className="text-center space-y-2">
          {isUploading && (
            <div className="flex items-center justify-center gap-2 text-blue-600">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <p className="text-sm font-medium">{t("Main.UploadingYourPost")}</p>
            </div>
          )}
          {!isUploading && allCompleted && (
            <div className="text-green-600">
              <Check className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm font-medium">{t("Main.PostUploaded")}</p>
            </div>
          )}
          {!isUploading && hasErrors && (
            <div className="text-red-600">
              <AlertCircle className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm font-medium">{t("Main.UploadFailed")}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        {!isUploading && (
          <div className="flex justify-center gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-6 py-2 cursor-pointer rounded-full bg-harp dark:text-black font-normal transition"
            >
              {t("Main.Close")}
            </button>
            {allCompleted && (
              <Link href="/">
                <button className="px-6 py-2 rounded-full bg-berry text-white font-normal">
                  {t("Main.GoFeed")}
                </button>
              </Link>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default UploadProgressPost;
