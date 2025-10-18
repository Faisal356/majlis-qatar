"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import TextArea from "@/components/FormControls/TextArea";
import InputField from "@/components/FormControls/InputField";
import { useTranslations } from "next-intl";

/**
 * @typedef {Object} FormData
 * @property {string} reason - Reason for leaving
 * @property {string} username - Username for verification
 * @property {string} newPassword - New password
 */

/**
 * Form component for account deletion
 * @param {Object} props
 * @param {FormData} props.formData - Form data state
 * @param {Function} props.onChange - Handler for form changes
 * @param {Function} props.onSubmit - Handler for form submission
 * @param {Function} props.onCancel - Handler for cancel action
 */
const DeleteAccountForm = ({ formData, onChange, onSubmit, onCancel }) => {
  const t = useTranslations();
  return (
    <form onSubmit={onSubmit} className="space-y-4 w-full md:w-1/2">
      <div className="max-w-md rounded py-2">
        <div className="flex flex-col gap-5">
          <TextArea
            id="reason"
            label={t("Main.Account.ReasonLeave")}
            required
            value={formData.reason}
            onChange={(value) => onChange('reason', value)}
            type="textarea"
            rows="7"
          />
          <InputField
            borderRadius="rounded-sm"
            id="username"
            label={t("Auth.Username")}
            required
            value={formData.username}
            onChange={(value) => onChange('username', value)}
            type="text"
          />
          <InputField
            borderRadius="rounded-sm"
            id="newPassword"
            label={t("Auth.Password")}
            required
            value={formData.newPassword}
            onChange={(value) => onChange('newPassword', value)}
            type="password"
          />
        </div>
      </div>
      <div className="flex items-center">
        <div className="flex items-center gap-4 mt-2">
          <button 
            type="button"
            onClick={onCancel}
            className="rounded-full text-base font-normal px-4 py-1.5 bg-haze text-black"
          >
            {t("Main.Cancel")}
          </button>
          <button 
            type="submit"
            className="rounded-full text-base text-white px-4 py-1.5 font-normal bg-berry"
          >
            {t("Main.Save")}
          </button>
        </div>
      </div>
    </form>
  );
};

/**
 * Account deletion page component
 */
const AccountPage = () => {
  const t = useTranslations();
  const [formData, setFormData] = useState({
    reason: "",
    username: "",
    newPassword: ""
  });

  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement account deletion logic
    console.log('Form submitted:', formData);
  };

  const handleCancel = () => {
    // TODO: Implement cancel logic
    window.history.back();
  };

  return (
    <main className="flex flex-col px-4 md:px-8 py-6">
      <div className="w-full lg:max-w-7xl flex flex-col">
        <div className="flex-1 pb-40 space-y-6">
          <div className="max-w-7xl mx-auto text-sm text-gray-800 space-y-6 ">
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <h1 className="text-base font-semibold text-black dark:text-white">
                    {t("Main.Account.AccountDelete")}
                  </h1>
                  <p className="text-sm max-w-4xl text-gray-500">
                    {t("Main.Account.AccountDesc")}
                  </p>
                  <Link 
                    href="/account-deletion-info" 
                    className="text-blue-500 hover:text-blue-600 transition-colors"
                  >
                    {t("Main.Account.LearnAccount")}
                  </Link>
                </div>
                <Link href="/settings" aria-label="Close">
                  <Image
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    src="/images/crossgrey.svg"
                    alt="Close"
                    width={36}
                    height={36}
                  />
                </Link>
              </div>
            </section>

            <DeleteAccountForm
              formData={formData}
              onChange={handleFormChange}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default AccountPage;
