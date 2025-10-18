import React, { useEffect, useRef, useState } from "react";
import Modal from "@/components/Modal/Modal";
import InputField from "@/components/FormControls/InputField";
import Button from "@/components/common/Button";
import SelectTopics from "@/components/Coummunity/SelectTopics";
import TextArea from "@/components/FormControls/TextArea";
import Glob from "@/components/icons/Glob";
import HRLine from "@/components/common/HRLine";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { useCtaegoriesWithTopics } from "@/lib/queries/CommunityQueries";
import { useCreateCommunity } from "@/lib/mutations/CommunityMutation";
import { formatCompactNumber } from "@/lib/utils";
import Loader from "../common/Loader";

/**
 * Step 1: Basic Information Form
 */
const BasicInfoStep = ({ formData, handleChange, handleNext, handleBack }) => {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">{t("Main.TellAboutCommunity")}</h2>
        <p className="text-sm text-monsoon dark:text-white">
          {t("Main.ANameDescriptionHelpPeople")}
        </p>
      </div>
      <div className="flex flex-col lg:flex-row items-start gap-4">
        <div className="lg:w-3/4 w-full space-y-4">
          <InputField
            id="name"
            txtColor="text-[#6A7980]"
            label={t("Main.CommunityName")}
            required
            value={formData?.name}
            onChange={handleChange}
            type="text"
          />
          <TextArea
            id="description"
            label={t("Main.Description")}
            required
            txtColor="text-[#6A7980]"
            value={formData?.description}
            onChange={handleChange}
            type="textarea"
            rows="7"
          />
        </div>

        <div className="w-full lg:w-1/2">
          <div className="rounded-md p-4 border bg-white dark:bg-dark-input border-[#00000033] shadow">
            <div className="space-y-2 w-full">
              <div>
                <p className="text-black dark:text-white text-sm font-semibold max-w-5xl">
                  {formData.name || t("Main.CommunityName")}
                </p>
                {/* <p className="flex items-center text-[11px] text-monsoon dark:text-white">
                  <span>{t("Main.Members")}</span> .{" "}
                  <span>
                    {formatCompactNumber(1, locale)} {t("Main.Online")}
                  </span>
                </p> */}
              </div>
              <p className="text-xs max-w-5xl">
                {formData.description || t("Main.AddAboutCommunity")}
              </p>
            </div>
          </div>
        </div>
      </div>
      <StepNavigation
        noCancel={false}
        step={1}
        handleBack={handleBack}
        handleNext={handleNext}
        titleDesc={!formData.name || !formData.description}
      />
    </div>
  );
};

/**
 * Step 2: Style Community Form
 */
const StyleCommunityStep = ({ formData, handleFileChange, fileRefs, handleNext, handleBack }) => {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">{t("Main.StyleYourCommunity")}</h2>
        <p className="text-sm text-monsoon">{t("Main.AddingVisualFlair")}</p>
      </div>
      <div className="flex flex-col lg:flex-row items-center gap-6">
        <div className="w-full lg:w-3/5 space-y-4">
          <input
            ref={fileRefs.banner}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange("banner", e.target.files[0])}
          />
          <input
            ref={fileRefs.icon}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange("icon", e.target.files[0])}
          />
          <div className="flex items-center gap-2  justify-between">
            <p className="text-monsoon">{t("Main.Banner")}</p>
            <Button
              icon={(formData.bannerPreview && "icon") || "/images/imageicon.svg"}
              variant={(formData.bannerPreview && "dark") || "secondary"}
              onClick={() => fileRefs.banner.current.click()}
            >
              {t("Main.Add")}
            </Button>
          </div>
          <div className="flex items-center gap-2 justify-between">
            <p className="text-monsoon">{t("Main.Icon")}</p>
            <Button
              icon={(formData.iconPreview && "icon") || "/images/imageicon.svg"}
              variant={(formData.iconPreview && "dark") || "secondary"}
              onClick={() => fileRefs.icon.current.click()}
            >
              {t("Main.Add")}
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-1/2">
          <p className="text-black dark:text-white text-sm font-semibold pb-2">
            {t("Main.Preview")}
          </p>
          <div className="rounded-lg border border-[#00000033] shadow">
            <div className="w-full">
              <div className="bg-[#e7e7e7] dark:bg-dark-input h-16">
                {formData.bannerPreview && (
                  <img
                    src={formData.bannerPreview}
                    alt="Banner"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="px-4 pb-4 pt-2 space-y-1">
                <p className="text-black dark:text-white text-sm font-semibold max-w-5xl">
                  {formData.name}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-monsoon">
                  {formData.iconPreview && (
                    <img
                      src={formData.iconPreview}
                      alt="Icon"
                      className="w-8 h-8 rounded-full border bg-white dark:bg-dark-card-primary border-gray-200"
                    />
                  )}
                  {/* <span>{t("Main.Members")}</span> .{" "}
                  <span>
                    {formatCompactNumber(1, locale)} {t("Main.Online")}
                  </span> */}
                </p>
                <p className="text-xs max-w-5xl">{formData.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <StepNavigation
        step={2}
        handleBack={handleBack}
        handleNext={handleNext}
        preview={!formData.banner || !formData.icon}
      />
    </div>
  );
};

/**
 * Step 3: Topics Selection
 */
const TopicsStep = ({ data, setFormData, handleNext, handleBack, topicLength }) => {
  return (
    <div className="space-y-8">
      <SelectTopics data={data?.data} setFormData={setFormData} />
      <StepNavigation
        step={3}
        handleBack={handleBack}
        handleNext={handleNext}
        topicLength={topicLength}
      />
    </div>
  );
};

/**
 * Step 4: Community Type Selection
 */
const CommunityTypeStep = ({ formData, handleChange, handleBack, handleSubmit, isSubmitting }) => {
  const t = useTranslations();

  const options = [
    {
      id: "public",
      icon: <Glob />,
      title: t("Main.Public"),
      desc: t("Main.AnyoneCanViewPostCommunity"),
    },
    {
      id: "private",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
        </svg>
      ),
      title: t("Main.Private"),
      desc: t("Main.OnlyApprovedUserCanViewContribute"),
    },
  ];

  return (
    <div className="flex flex-col space-y-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{t("Main.WhatKindOfCommunity")}</h2>
        <p className="text-sm text-pale dark:text-white">
          {t("Main.DecideWhoCanViewAndContribute")}{" "}
          <b className="text-black dark:text-white">{t("Main.Important")}</b>{" "}
          {t("Main.OnceSetYouWillNeed")}
        </p>
      </div>

      <div className="space-y-4">
        {options.map((option) => (
          <label
            key={option.id}
            className={`cursor-pointer relative border border-gray-200 dark:border-[#2A3236] rounded-md p-5 flex justify-between items-center transition-all
              ${
                formData.status === option.id
                  ? "border-blue-800 bg-gray-100 dark:bg-[#2A3236] shadow-sm"
                  : "hover:border-gray-400"
              }`}
          >
            <div className="flex items-center gap-3">
              {option.icon}
              <div className="flex flex-col">
                <span className="font-medium text-black dark:text-white">{option.title}</span>
                <span className="text-sm text-pale dark:text-white">{option.desc}</span>
              </div>
            </div>

            {/* Custom radio indicator */}
            <div className="ml-4">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                ${
                  formData.status === option.id
                    ? "border-blue-900"
                    : "border-gray-400 dark:border-[#2A3236]"
                }`}
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full bg-blue-900 transition-all ${
                    formData.status === option.id ? "opacity-100" : "opacity-0"
                  }`}
                ></div>
              </div>
              <input
                type="radio"
                name="status"
                value={option.id}
                checked={formData.status === option.id}
                onChange={handleChange}
                className="absolute opacity-0 inset-0 cursor-pointer"
              />
            </div>
          </label>
        ))}
      </div>

      <HRLine height="h-[1px]" />
      <div className="flex flex-col lg:flex-row items-center gap-4 justify-end">
        <Button onClick={handleBack} className="w-full lg:max-w-fit" type="button" variant="primary">
          {t("Main.Back")}
        </Button>
        <Button type="submit" name="createCommunity" className="w-full lg:max-w-fit" variant="dark" onClick={handleSubmit}>
          {isSubmitting ? <Loader /> : t("SideBar.CreateCommunity")}
        </Button>
      </div>
    </div>
  );
};

/**
 * Step Navigation Component
 */
const StepNavigation = ({ step, noCancel = true, handleBack, handleNext, topicLength = 0, titleDesc = false, preview = false }) => {
  const t = useTranslations();
  const locale = useLocale();

  // step-specific disabling logic
  const isDisabled =
    (step === 1 && titleDesc) || // no name/description
    (step === 2 && preview) || // no banner/icon
    (step === 3 && topicLength < 3); // less than 3 topics

  return (
    <div className="flex items-center justify-between gap-4 pb-2">
      <p className="text-base text-black dark:text-white">
        <span className="text-red-900 dark:text-red-200">
          {formatCompactNumber(step, locale)}
        </span>
        /{formatCompactNumber(4, locale)}
      </p>
      <span className="flex items-center gap-2">
        {noCancel && (
          <Button onClick={handleBack} type="button" variant="primary">
            {t("Main.Back")}
          </Button>
        )}
        <Button
          disabled={isDisabled}
          type="button"
          onClick={handleNext}
          variant="danger"
        >
          {t("Main.Next")}
        </Button>
      </span>
    </div>
  );
};

/**
 * Create Community Modal Component
 */
const CreateCommunityModal = ({ OpenCommunity, setOpenCommunity }) => {
  const t = useTranslations();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    slug: "",
    icon: "",
    banner: "",
    settings: { matureContent: true },
    tags: [],
    status: "public",
    iconPreview: "",
    bannerPreview: "",
  });

  const { data } = useCtaegoriesWithTopics();
  const mutation = useCreateCommunity();

  const fileRefs = {
    icon: useRef(null),
    banner: useRef(null),
  };

  const handleNext = () => setStep((prev) => prev + 1);
  const handleBack = () => setStep((prev) => (prev === 1 ? prev : prev - 1));

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "name") {
        updated.slug = value
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-+|-+$/g, "");
      }

      return updated;
    });
  };

  const handleFileChange = (field, file) => {
    const previewUrl = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      [field]: file,
      [`${field}Preview`]: previewUrl,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = new FormData();
    payload.append("name", formData.name);
    payload.append("description", formData.description);
    payload.append("slug", formData.slug);
    payload.append("banner", formData.banner);
    payload.append("icon", formData.icon);
    payload.append("settings", JSON.stringify(formData.settings));
    formData.tags.forEach((tag) => {
      payload.append("tags[]", tag);
    });
    payload.append("status", formData.status);

    try {
      const response = await mutation.mutateAsync(payload);
      if (response?.status === "success") {
        toast.success(t("PopUp.CommunitySaved"));
        setOpenCommunity(false);
      }
    } catch (error) {
       toast.error(t("PopUp.CommunityError"));
    }
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      slug: prev.name.trim().toLowerCase().replace(/\s+/g, "-"),
    }));
  }, [formData.name]);

  return (
    <Modal
      show={OpenCommunity}
      maxWidth="3xl"
      onClose={() => setOpenCommunity(false)}
      modalTitle={null}
    >
      <form onSubmit={handleSubmit} className="px-6 py-4">
        {step === 1 && (
          <BasicInfoStep
            formData={formData}
            handleChange={handleChange}
            handleNext={handleNext}
            handleBack={handleBack}
          />
        )}

        {step === 2 && (
          <StyleCommunityStep
            formData={formData}
            handleFileChange={handleFileChange}
            fileRefs={fileRefs}
            handleNext={handleNext}
            handleBack={handleBack}
          />
        )}

        {step === 3 && (
          <TopicsStep
            data={data}
            setFormData={setFormData}
            handleNext={handleNext}
            handleBack={handleBack}
            topicLength={formData.tags.length}
          />
        )}

        {step === 4 && (
          <CommunityTypeStep
            formData={formData}
            handleChange={handleChange}
            handleBack={handleBack}
            handleSubmit={handleSubmit}
            isSubmitting={mutation.isPending}
          />
        )}
      </form>
    </Modal>
  );
};

export default CreateCommunityModal;
