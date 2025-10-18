"use client";
import React, { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { Check } from "lucide-react";
import AuthService from "@/services/AuthService";
import useAuthStore from "@/store/useAuthStore";
import { setAndPersistUser } from "@/lib/utils";
import Loader from "../common/Loader";

const Age = ({ show, onClose }) => {
  const t = useTranslations();
  const { data, updateUser } = useAuthStore();
  const [selectedAge, setSelectedAge] = useState(data?.age || "");
  const [loading, setLoading] = useState(false);

  const ageOptions = [
    { value: "less_than_18", label: t("Main.ProfileSettings.Less18") },
    { value: "18_to_25", label: t("Main.ProfileSettings.18-25") },
    { value: "26_to_35", label: t("Main.ProfileSettings.25-35") },
    { value: "more_than_35", label: t("Main.ProfileSettings.More35") }
  ];

  const handleSave = async () => {
    if (!selectedAge) {
      toast.error(t("Main.ProfileSettings.SelectAge"));
      return;
    }

    setLoading(true);
    try {
      const res = await AuthService.changeProfile({ age: selectedAge });

      if (res?.status === "success") {
        updateUser({ age: selectedAge });
        toast.success(t("Main.ProfileSettings.AgeUpdated"));
        onClose();
      }
    } catch (error) {
      toast.error(t("Main.ProfileSettings.FailUpdateAge"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedAge(data?.age || "");
    onClose();
  }

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={handleClose}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.ProfileSettings.Age")}
        </h2>
      }
    >
      <div className="px-5 pt-4 pb-8 space-y-4">
        <p className="text-gray-500 dark:text-white mb-6">
          {t("Main.ProfileSettings.SelectAge")}
        </p>

        {/* Age Options */}
        <div className="space-y-3">
          {ageOptions.map((option) => (
            <div
              key={option.value}
              onClick={() => setSelectedAge(option.value)}
              className={`
                flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200
                ${selectedAge === option.value
                  ? "bg-[#870037]/10 border border-[#870037]"
                  : "bg-gray-50 hover:bg-gray-100 border border-transparent"}
              `}
            >
              <span
                className={`text-lg font-medium ${selectedAge === option.value ? "text-[#870037]" : "text-gray-800"
                  }`}
              >
                {option.label}
              </span>
              {selectedAge === option.value && (
                <Check size={20} className="text-[#870037]" />
              )}
            </div>
          ))}
        </div>

        {/* Footer Buttons */}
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
            disabled={loading || !selectedAge}
            className="px-6 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader /> : t("Main.Save")}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Age;
