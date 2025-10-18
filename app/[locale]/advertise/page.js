"use client";

import Label from "@/components/FormControls/Label";
import { useState } from "react";
import SimpleInputField from "@/components/FormControls/SimpleInputField";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Link from "next/link";

/**
 * @typedef {Object} FormData
 * @property {string} username - User's username
 * @property {string} firstname - User's first name
 * @property {string} lastname - User's last name
 * @property {string} business_name - Business name
 * @property {string} business_website - Business website URL
 * @property {boolean} is_advertising_agency - Whether user works with an advertising agency
 */

/**
 * Form field component for the advertise form
 * @param {Object} props
 * @param {string} props.id - Field ID
 * @param {string} props.label - Field label translation key
 * @param {string} props.value - Field value
 * @param {Function} props.onChange - Change handler
 * @param {boolean} props.required - Whether field is required
 */
const FormField = ({ id, label, value, onChange, required }) => {
  const t = useTranslations();
  
  return (
    <div className="w-full">
      <Label label={t(label)} required={required} />
      <SimpleInputField
        id={id}
        label={t(label)}
        required={required}
        type="text"
        value={value}
        onChange={onChange}
        placeholder=""
        txtColor="text-gray-700"
        borderRadius="rounded-sm"
        h="h-12"
        className="mt-4 w-full"
      />
    </div>
  );
};

/**
 * Advertise page component
 */
const Advertise = () => {
  const t = useTranslations();
  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    business_name: "",
    business_website: "",
    is_advertising_agency: false,
  });

  const handleInputChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement form submission logic
    console.log('Form submitted:', formData);
  };

  return (
    <main className="w-full lg:w-5/6 flex flex-col px-4 md:px-8 py-6">
      <div className="flex-1 space-y-6">
        <header>
          <h1 className="text-xl font-bold mb-2">
            {t("Main.Advertise.WelcomeToMajlisAds")}
          </h1>
          <p className="text-sm">{t("Main.Advertise.SetUpYourAccount")}</p>
        </header>

        <form onSubmit={handleSubmit} className="my-12 space-y-8">
          <FormField
            id="username"
            label="Main.Advertise.Username"
            value={formData.username}
            onChange={handleInputChange}
            required={true}
          />

          <div className="flex md:flex-row lg:flex-row xl:flex-row sm:flex-col gap-6">
            <FormField
              id="firstname"
              label="Main.Advertise.Firstname"
              value={formData.firstname}
              onChange={handleInputChange}
              required={true}
            />
            <FormField
              id="lastname"
              label="Main.Advertise.Lastname"
              value={formData.lastname}
              onChange={handleInputChange}
              required={true}
            />
          </div>

          <FormField
            id="business_name"
            label="Main.Advertise.BusinessName"
            value={formData.business_name}
            onChange={handleInputChange}
            required={true}
          />

          <FormField
            id="business_website"
            label="Main.Advertise.BusinessWebsite"
            value={formData.business_website}
            onChange={handleInputChange}
            required={true}
          />

          <div className="flex gap-4 items-center">
            <input
              type="checkbox"
              id="is_advertising_agency"
              checked={formData.is_advertising_agency}
              onChange={handleInputChange}
              className="w-5 h-5 cursor-pointer"
            />
            <label htmlFor="is_advertising_agency" className="w-1/2 cursor-pointer">
              {t("Main.Advertise.IWorkWithAnAdvertisingAgency")}
            </label>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="submit"
              className="px-4 py-1.5 bg-berry text-white rounded-full cursor-pointer hover:bg-berry/90 transition-colors"
            >
              {t("Main.Next")}
            </button>
          </div>
        </form>

        <footer className="text-sm md:text-lg flex items-center justify-center w-full gap-2">
          <Link
            href="/book-call"
            className="text-blue-500 hover:text-blue-600 transition-colors flex items-center gap-2"
          >
            <Image
              width={23}
              height={23}
              src="/images/calender.svg"
              alt="Calendar"
              priority
            />
            {t("Main.Advertise.BookYourCall")}
          </Link>
          {t("Main.Advertise.WithAnAdsExpert")}
        </footer>
      </div>
    </main>
  );
};

export default Advertise;
