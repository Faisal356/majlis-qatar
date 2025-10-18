"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";

import { profile } from "@/services/ProfileService";
import AuthService from "@/services/AuthService";

import Error from "@/components/common/Error";
import Footer from "@/components/common/Footer";
import ProfileDropdown from "@/components/header/ProfileDropdown";
import HomeSidebarSkeleton from "@/components/skeletons/PostSkeleton/HomeSidebarSleleton";
import PlaceholderImage from "@/public/images/placeholder-post.png";
import Loader from "@/components/common/Loader";
import Posts from "@/components/profile/Posts";
import Comments from "@/components/profile/Comments";
import Saved from "@/components/profile/Saved";
import Voted from "@/components/profile/Voted";
import SavedComments from "@/components/profile/SavedComments";
import History from "@/components/profile/History";
import { formatCompactNumber } from "@/lib/utils";
import ProfileDropdownSkeleton from "@/components/skeletons/PostSkeleton/ProfileDropdownSkeleton";

const ProfileTabs = ({ activeTab, setActiveTab }) => {
  const t = useTranslations();
  const tabs = [
    t("Main.Posts"),
    t("Main.Comments"),
    t("Main.SavedComments"),
    t("Main.Voted"),
    t("Main.SavedPosts"),
    t("Main.History"),
  ];

  const scrollRef = useRef(null);
  const [showLeftShadow, setShowLeftShadow] = useState(false);
  const [showRightShadow, setShowRightShadow] = useState(false);

  const updateShadows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeftShadow(el.scrollLeft > 0);
    setShowRightShadow(el.scrollLeft + el.clientWidth < el.scrollWidth);
  };

  useEffect(() => {
    updateShadows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateShadows);
    window.addEventListener("resize", updateShadows);
    return () => {
      el.removeEventListener("scroll", updateShadows);
      window.removeEventListener("resize", updateShadows);
    };
  }, []);

  return (
    <div className="mt-2 mb-3 relative">
      {showLeftShadow && (
        <div className="absolute left-0 top-0 bottom-0 w-6 pointer-events-none z-10"></div>
      )}
      {showRightShadow && (
        <div className="absolute right-0 top-0 bottom-0 w-6 pointer-events-none z-10"></div>
      )}

      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto sm:flex-wrap sm:justify-start scrollbar-none"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 sm:flex-shrink rounded-full cursor-pointer transition text-sm sm:text-base font-medium py-1.5 px-3 sm:px-2.5 my-1 ${
              activeTab === tab
                ? "bg-wisp dark:bg-dark-secondary text-black dark:text-white"
                : "bg-white dark:bg-dark-active-primary text-black dark:text-white hover:bg-gray-200 dark:hover:bg-dark-secondary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};

// Progress bar for upload
const ProgressBar = ({ progress }) => (
  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
    <div
      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
      style={{ width: `${progress}%` }}
    ></div>
  </div>
);

// Modal to update profile image
const ImagePreviewModal = ({
  isOpen,
  onClose,
  profilePicture,
  onUploadComplete,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return setError(t("Main.Profile.ValidImage"));
    }
    if (file.size > 5 * 1024 * 1024) {
      return setError(t("Main.Profile.FileSize"));
    }

    setError("");
    setSelectedFile(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const simulateProgress = (callback) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 10 + 5;
      if (progress >= 90) {
        clearInterval(interval);
        setUploadProgress(90);
        callback?.();
      } else {
        setUploadProgress(progress);
      }
    }, 100);
    return interval;
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    const interval = simulateProgress();

    try {
      const formData = new FormData();
      formData.append("profile_picture", selectedFile);
      const res = await AuthService.changeProfileImage(formData);

      clearInterval(interval);
      if (res?.status === "success") {
        setUploadProgress(100);
        setTimeout(() => {
          onUploadComplete?.();
          handleCancel();
        }, 500);
      } else {
        throw new Error(t("Main.Profile.UploadFail"));
      }
    } catch (err) {
      clearInterval(interval);
      setError(t("Main.Profile.UploadFail"));
      toast.error(t("Main.Profile.UploadFail"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadProgress(0);
    setError("");
    setIsUploading(false);
    onClose();
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-300 opacity-90 z-[999999] flex items-center justify-center px-4">
      <div className="bg-white  dark:bg-dark-card-secondary  rounded-xl p-6 w-full max-w-md">
        <div className="flex justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {t("Main.UpdatePicture")}
          </h2>
          <button onClick={handleCancel} className="text-2xl">
            &times;
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="w-40 h-40 relative">
            {previewUrl ? (
              <img
                src={previewUrl}
                className="w-full h-full rounded-lg object-cover border"
                alt="preview"
              />
            ) : (
              <Image
                src={profilePicture || PlaceholderImage}
                alt="Profile"
                fill
                className="rounded-lg object-cover"
              />
            )}
          </div>

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          {isUploading && (
            <div className="w-full">
              <div className="flex justify-between text-sm mb-1">
                <span>{t("Main.Uploading")}</span>
                <span>{formatCompactNumber(Math.round(uploadProgress),locale)}%</span>
              </div>
              <ProgressBar progress={uploadProgress} />
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            hidden
            disabled={isUploading}
          />
          <button
            onClick={() => fileInputRef.current.click()}
            disabled={isUploading}
            className="w-full rounded-full bg-wisp cursor-pointer text-black  py-2"
          >
            {selectedFile ? t("Main.ChangeImage") : t("Main.ChooseImage")}
          </button>
          <div className="flex w-full gap-3 mt-2">
            <button
              onClick={handleCancel}
              disabled={isUploading}
              className="flex-1 rounded-full bg-haze text-black py-2 cursor-pointer"
            >
              {t("Main.Cancel")}
            </button>
            <button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="flex-1 rounded-full bg-berry cursor-pointer text-white py-2 flex justify-center items-center"
            >
              {isUploading ? (
                <>
                  <Loader />
                </>
              ) : (
                t("Main.Update")
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ========================
// MAIN COMPONENT
// ========================
export default function Profile() {
  const t = useTranslations();
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState(t("Main.Posts"));
  const [imagePreviewModal, setImagePreviewModal] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);

  const getProfileData = async () => {
    setLoading(true);
    try {
      const res = await profile();
      setData(res.data);
      if (res?.data?.profile_picture) {
        setProfileImage(res.data.profile_picture);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfileData();
  }, []);

  const handleUploadComplete = () => {
    getProfileData();
  };

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-[992px] lg:mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        {/* Main Content */}
        <div className="flex flex-col w-full space-y-6">
          <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
            <div className="relative">
              <Image
                src={profileImage || data?.profile_picture || PlaceholderImage}
                width={150}
                height={150}
                alt="User"
                className="rounded-lg w-36 h-36 object-cover"
              />

              {/* Tooltip if not logged in */}
              {!data?.email ? (
                <div className="absolute -right-1 bottom-1 group">
                  <button
                    disabled
                    className="border border-black bg-gray-200 rounded-full p-2 shadow-sm opacity-60 cursor-not-allowed"
                  >
                    <svg
                      className="w-5 h-5 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </button>
                  <div className="absolute bottom-12 right-0 w-56 bg-berry text-white text-xs px-3 py-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition">
                    {t("Main.ProfileSettings.LoginToUpdateProfile")}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setImagePreviewModal(true)}
                  className="absolute -right-1 bottom-1 border border-black bg-white dark:bg-dark-active-secondary rounded-full p-2 shadow-sm"
                  title="Change Profile Picture"
                >
                  <svg
                    className="w-5 h-5 text-gray-600 dark:text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </button>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{data?.username}</h2>
              <p className="text-gray-600 dark:text-gray-400">{data?.email}</p>
            </div>
          </div>

          <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />

          {activeTab === t("Main.Posts") && <Posts />}
          {activeTab === t("Main.Comments") && (
            <Comments profileComment={true} />
          )}
          {activeTab === t("Main.SavedPosts") && <Saved />}
          {activeTab === t("Main.Voted") && <Voted />}
          {activeTab === t("Main.SavedComments") && (
            <SavedComments profileComment={true} />
          )}
          {activeTab === t("Main.History") && <History profileComment={true} />}
        </div>

        {/* Right Sidebaring */}
        {loading ? (
          <ProfileDropdownSkeleton />
        ) : (
          <aside className="w-full hidden lg:block">
            <div className="sticky top-6 max-h-[calc(100vh-48px)] overflow-y-auto scrollbar-hide pr-2">
              <ProfileDropdown data={data} />
              <Footer />
            </div>
          </aside>
        )}

        {/* Modals */}
        {imagePreviewModal && (
          <ImagePreviewModal
            isOpen={imagePreviewModal}
            onClose={() => setImagePreviewModal(false)}
            profilePicture={data?.profile_picture}
            onUploadComplete={handleUploadComplete}
          />
        )}
      </div>
    </div>
  );
}
