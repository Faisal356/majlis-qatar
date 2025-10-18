"use client";
import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { Check } from "lucide-react";
import AuthService from "@/services/AuthService";
import useAuthStore from "@/store/useAuthStore";
import { setAndPersistUser } from "@/lib/utils"; // helper that updates store + localStorage
import Loader from "../common/Loader";

const Gender = ({ show, onClose }) => {
  const t = useTranslations();
  const { data, updateUser } = useAuthStore();
  const [selectedGender, setSelectedGender] = useState(data?.gender || "");
  const [loading, setLoading] = useState(false);

  const genderOptions = [
    { value: "female", label: t("Main.ProfileSettings.Women") },
    { value: "male", label: t("Main.ProfileSettings.Men") },
    { value: "other", label: t("Main.ProfileSettings.Other") },
    { value: "prefer_not_to_say", label: t("Main.ProfileSettings.PreferNot") }
  ];

  const handleSave = async () => {
    if (!selectedGender) {
      toast.error(t("Main.ProfileSettings.SelectGender"));
      return;
    }

    setLoading(true);
    try {
      const res = await AuthService.changeProfile({ gender: selectedGender });

      if (res?.status === "success") {
        // update store & persist immediately
        updateUser({ gender: selectedGender });

        toast.success(t("Main.ProfileSettings.GenderUpdate"));
        onClose();
      }
    } catch (error) {
      toast.error(t("Main.ProfileSettings.FailUpdateGender"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedGender(data?.gender || "");
    onClose();
  };

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={handleClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.ProfileSettings.Gender")}
        </h2>
      }
    >
      <div className="px-5 pt-4 pb-8 space-y-4">
        <p className="text-gray-500 dark:text-white mb-6">
          {t("Main.ProfileSettings.SelectGender")}
        </p>

        <div className="space-y-3">
          {genderOptions.map((option) => (
            <div
              key={option.value}
              onClick={() => setSelectedGender(option.value)}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200
                ${selectedGender === option.value
                  ? "bg-[#870037]/10 border border-[#870037]"
                  : "bg-gray-50 hover:bg-gray-100 border border-transparent"
                }`}
            >
              <span
                className={`text-lg font-medium ${selectedGender === option.value
                    ? "text-[#870037]"
                    : "text-gray-800"
                  }`}
              >
                {option.label}
              </span>
              {selectedGender === option.value && (
                <Check size={20} className="text-[#870037]" />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            {t("Main.Cancel")}
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !selectedGender}
            className="px-6 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader /> : t("Main.Save")}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Gender;
