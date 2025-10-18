"use client";

import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import AuthService from "@/services/AuthService";
import Loader from "../common/Loader";
import useAuthStore from "@/store/useAuthStore";

const PhoneNumber = ({ show, onClose, setVerification }) => {
  const t = useTranslations();
  const [loading, setLoading] = useState(false);
  const { data } = useAuthStore();
  const [phone, setPhone] = useState(data?.phone_number || +92);

  const handleSave = async () => {
    if (!phone) {
      toast.error(t("Main.ProfileSettings.PhoneRequired"));
      return;
    }
    setLoading(true);
    try {
      const res = await AuthService.sendOTP({ type: "phone", value: phone })
      if (res?.status === "success") {
        setVerification(true);
        toast.success(t("Auth.SendOTPPhone"))
        onClose();
        if (phone) {
          localStorage.setItem("Phone", phone);
        }
      }
    } catch (error) {
      toast.error(t("Auth.OTPFailed"));
    } finally {
      setLoading(false);
    }

  };

  const getButtonText = () => {
    return t("Main.Update");
  };


  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={onClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.ProfileSettings.PhoneNumber")}
        </h2>
      }
    >
      <div className="px-5 pt-4 pb-8 space-y-4">
        <p className="text-gray-500 dark:text-white mb-4">
          {t("Main.ProfileSettings.UpdateYourPhone")}
        </p>
        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
          {t("Main.ProfileSettings.YourPhone")}
        </label>
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-full bg-gray-100 px-4 py-2 mb-6 text-gray-800 outline-none focus:ring-2 focus:ring-[#870037] focus:bg-white"
        />

        {/* Footer Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            {t("Main.Cancel")}
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !phone}
            className="px-4 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader /> : getButtonText()}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PhoneNumber;
