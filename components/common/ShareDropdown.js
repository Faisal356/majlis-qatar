"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useGlobalStore from "@/store/useGlobalStore";
import useAuthStore from "@/store/useAuthStore"; // 🔹 check login
import { CopyIcon, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";

const ShareDropdown = ({ open, onClose, copyPostLink, setShareModal, item, profileShare }) => {
  const { setPostData } = useGlobalStore();
  const currentUser = useAuthStore((state) => state.data);
  const isLoggedIn = !!currentUser?.id;

  const t = useTranslations();
  const dropdownRef = useRef(null);
  const [showTooltip, setShowTooltip] = useState(false);

  const openShareModal = () => {
    setShareModal(true);
    setPostData(item);
    onClose();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const menuItemClasses =
    "relative flex items-center gap-3 px-4 py-2 text-sm dark:text-white rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-berry";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, scale: 0.9, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -10 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="absolute z-[9999] ltr:right-0 rtl:left-0 mt-2 w-56 rounded-xl bg-white dark:bg-dark-card-secondary border border-gray-200 dark:border-[#2C2C2C] shadow-xl overflow-hidden"
        >
          <div className="flex flex-col p-1">
            {/* Copy Link → always clickable */}
            <motion.button
              whileHover={{ x: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                copyPostLink();
                onClose();
              }}
              className={`${menuItemClasses} hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
            >
              <CopyIcon className="text-blue-500" size={18} />
              <span>{t("Main.CopyLink")}</span>
            </motion.button>

            {/* Share to Community */}
            {!profileShare && (
              <div
                className="relative"
                onMouseEnter={() => !isLoggedIn && setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              >
                <motion.button
                  whileHover={isLoggedIn ? { x: 5 } : {}}
                  whileTap={isLoggedIn ? { scale: 0.95 } : {}}
                  onClick={() => {
                    if (isLoggedIn) {
                      openShareModal();
                    }
                  }}
                  disabled={!isLoggedIn}
                  className={`${menuItemClasses} ${
                    isLoggedIn
                      ? "hover:bg-gray-200 dark:hover:bg-dark-card-primary"
                      : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  <Share2 className="text-green-500" size={18} />
                  <span>{t("Main.ShareToCommunity")}</span>
                </motion.button>

                {/* Tooltip if not logged in */}
                <AnimatePresence>
                  {showTooltip && !isLoggedIn && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="absolute -top-10 left-1/2 -translate-x-1/2 bg-berry text-white px-3 py-2 rounded-lg text-xs shadow-lg whitespace-nowrap"
                    >
                      {t("Auth.LoginToShare")}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ShareDropdown;
