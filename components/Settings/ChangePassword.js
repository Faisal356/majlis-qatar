"use client";
import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import AuthService from "@/services/AuthService";
import useAuthStore from "@/store/useAuthStore";
import { setAndPersistUser } from "@/lib/utils";
import Loader from "../common/Loader";

/**
 * @typedef {Object} ChangePasswordProps
 * @property {boolean} show - Whether to show the modal
 * @property {Function} onClose - Function to call when modal is closed
 */

/**
 * Change password modal component
 * @param {ChangePasswordProps} props
 */
const ChangePassword = ({ show, onClose }) => {
  const t = useTranslations();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showCurrentPassword, setShowCurentPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    // Validation
    if (!newPassword || !currentPassword) {
      toast.error("Main.ProfileSettings.AllPasswordFiled");
      return;
    }

    if (newPassword.length < 8) {
      toast.error(t("Main.ProfileSettings.Password8Char"));
      return;
    }

    setLoading(true);
    try {
      const res = await AuthService.changePassword({
        newPassword: newPassword,
        currentPassword: currentPassword,
      });

      if (res?.status === "success") {
        toast.success(t("Main.ProfileSettings.PasswordUpdate"));
        // Reset form
        setNewPassword("");
        setCurrentPassword("");
        onClose();
      }
    } catch (error) {
      toast.error(t("Main.ProfileSettings.FailPasswordUpdate"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form when closing
    setNewPassword("");
    setCurrentPassword("");
    setShowNewPassword(false);
    setShowCurentPassword(false);
    onClose();
  };

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={handleClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.ProfileSettings.ChangePassword")}
        </h2>
      }
    >
      <div className="px-5 pt-4 pb-8 space-y-4">
        <p className="text-gray-500 dark:text-white mb-4">
          {t("Main.ProfileSettings.UpdatePassword")}
        </p>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-white">
            {t("Main.ProfileSettings.CurrentPassword")} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showCurrentPassword ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-full bg-gray-100 px-4 py-2 pr-12 text-gray-800 outline-none focus:ring-2 focus:ring-[#870037] focus:bg-white"
              placeholder={t('Main.ProfileSettings.CurrentPassword')}
            />
            <button
              type="button"
              onClick={() => setShowCurentPassword(!showCurrentPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* New Password Field */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-white">
            {t("Main.ProfileSettings.NewPassword")}<span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-full bg-gray-100 px-4 py-2 pr-12 text-gray-800 outline-none focus:ring-2 focus:ring-[#870037] focus:bg-white"
              placeholder={t('Main.ProfileSettings.NewPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            {t('Main.Cancel')}
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !newPassword || !currentPassword}
            className="px-6 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader />
              </>
            ) : (
              t("Main.Save")
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ChangePassword;
