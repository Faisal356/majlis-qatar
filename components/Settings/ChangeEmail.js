"use client";
import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import AuthService from "@/services/AuthService";
import Loader from "../common/Loader";
import useAuthStore from "@/store/useAuthStore";

const ChangeEmail = ({ show, onClose, setVerification, otpStatus }) => {
  const t = useTranslations();
  const { data } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(data?.email);

  const handleSave = async () => {
    if (!email) {
      toast.error(t("Auth.EmailRequired"));
      return;
    }

    setLoading(true);
    try {
      const res = await AuthService.sendOTP({ type: "email", value: email })
      if (res?.status === "success") {
        setVerification(true);
        toast.success(t("Auth.SendOTPEmail"))
        onClose();
        if (email) {
          localStorage.setItem("Email", email);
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
          {t("Main.General.ChangeEmail")}
        </h2>
      }
    >
      <div className="px-5 pt-4 pb-8 space-y-4">
        {/* Email Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-white">
            {t("Auth.Email")} <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-full bg-gray-100 px-4 py-2 pr-12 text-gray-800 outline-none focus:ring-2 focus:ring-[#870037] focus:bg-white"
            placeholder={t("Auth.Email")}
          />
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            {t("Main.Cancel")}
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !email}
            className="px-6 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader /> : getButtonText()}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ChangeEmail;
