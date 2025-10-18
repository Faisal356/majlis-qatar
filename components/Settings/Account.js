"use client";
import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import AuthService from "@/services/AuthService";
import Loader from "../common/Loader";
import useAuthStore from "@/store/useAuthStore";

const Account = ({ show, onClose }) => {
  const t = useTranslations();
  const [loading, setLoading] = useState(false);
  const logoutHandler = () => useAuthStore.getState().logout();
  const { data,updateUser } = useAuthStore();

  const handleAction = async () => {
    if (data?.canRestore === false) {
      // Delete flow
      setLoading(true);
      try {
        const res = await AuthService.deleteAccount();
        if (res?.status === "success") {
          toast.success(t("Auth.AccountDeleted")); 
          logoutHandler();
          onClose();
        }
      } catch (error) {
        toast.error(t("Auth.AccountFailed")); 
      } finally {
        setLoading(false);
      }
    } else if (data?.canRestore === true) {
      // Restore flow
      setLoading(true);
      try {
        const res = await AuthService.restoreAccount();
        if (res?.status === "success") {
          toast.success(t("Auth.AccountRestored")); 
          updateUser({ canRestore: false });
          onClose();
        }
      } catch (error) {
        toast.error(t("Auth.AccountRestoredFailed")); 
      } finally {
        setLoading(false);
      }
    }
  };

  const getButtonText = () => {
    return data?.canRestore === false ? t("Main.Delete") : t("Main.Restore");
  };

  const getMessage = () => {
    if (data?.canRestore === false) {
      return t("Main.ProfileSettings.AccountMessage");
    }
    return t("Main.ProfileSettings.RestoreMessage");
  };

  // Decide button colors based on action
  const actionButtonClasses =
    data?.canRestore === false
      ? "bg-[#870037] hover:bg-[#6d002c]" // Delete → Berry (red)
      : "bg-green-600 hover:bg-green-700"; // Restore → Green

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {data?.canRestore === false
            ? t("Main.General.DeleteAccount")
            : t("Main.General.RestoreAccount")}
        </h2>
      }
    >
      <p className="text-center text-gray-500 text-sm px-4 pt-10">
        {getMessage()}
      </p>

      {/* Footer Buttons */}
      <div className="flex justify-center gap-4 px-4 pt-10 py-8">
        <button
          onClick={onClose}
          disabled={loading}
          className="px-6 py-2 w-1/2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50"
        >
          {t("Main.Cancel")}
        </button>
        <button
          onClick={handleAction}
          disabled={loading}
          className={`px-6 py-2 w-1/2 text-white rounded-full transition-colors disabled:opacity-50 ${actionButtonClasses}`}
        >
          {loading ? <Loader /> : getButtonText()}
        </button>
      </div>
    </Modal>
  );
};

export default Account;
