"use client";

import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useLocale, useTranslations } from "next-intl";
import InputField from "../FormControls/InputField";
import { createShare } from "@/services/ShareServie";
import { toast } from "react-toastify";
import Button from "../common/Button";
import Loader from "../common/Loader";
import useAuthStore from "@/store/useAuthStore";
import SimpleInputField from "../FormControls/SimpleInputField";
import TextArea from "../FormControls/TextArea";
import { reportAction } from "@/services/CommentService";

/**
 * @typedef {Object} SaveDraftPostProps
 * @property {boolean} show
 * @property {Function} onClose
 * @property {Function} CreatePostHandler
 */

const ReportModal = ({ show, onClose, targetId,targetType }) => {
  const t = useTranslations();
  const locale = useLocale();

  const user = useAuthStore((state) => state?.data);

  const [loading, isLoading] = useState(false);

  const [reportContent, setReportContent] = useState({
    reason: "",
    details: "",
  });

  const reportContentData = {
    reporterId: user?.id,
    targetType: targetType,
    targetId: targetId,
    reason: reportContent.reason,
    details: reportContent.details,
  };

  const handleReportChange = (e) => {
    const { name, value } = e.target;
    setReportContent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  console.log(reportContentData);

  const createReportHandler = async () => {
    isLoading(true);
    try {
      const res = await reportAction(reportContentData);
      if (res?.status === "success") {
        toast.success(t("PopUp.Reported"));
        onClose();
        setReportContent({});
      }
    } catch (error) {
      toast?.error(t("PopUp.ReportError"));
    } finally {
      isLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      maxWidth="2xl"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.Report")}
        </h2>
      }
    >
      <div className="p-6 flex flex-col gap-6">
        {/* Header Info */}

        <div className="w-full space-y-4">
          <InputField
            id="reason"
            txtColor="text-[#6A7980]"
            label={t("Main.Reason")}
            required
            value={reportContent?.reason}
            onChange={handleReportChange}
            type="text"
          />
          <TextArea
            id="details"
            label={t("Main.Details")}
            required
            txtColor="text-[#6A7980]"
            value={reportContent?.details}
            onChange={handleReportChange}
            type="textarea"
            rows="7"
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
          <Button
            variant="primary"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-harp text-black"
          >
            {t("Main.Cancel")}
          </Button>
          <Button
            type="button"
            variant="dark"
            disabled={!reportContent?.reason || loading}
            onClick={createReportHandler}
            className="px-6 py-2 rounded-full disabled:cursor-not-allowed text-white"
          >
            {loading ? <Loader spinnerColor="border-white" /> : t("Main.Report")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ReportModal;
