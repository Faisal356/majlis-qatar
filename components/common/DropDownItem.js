"use client";

import { useTranslations } from "next-intl";
import { useRef, useEffect, useState } from "react";
import ThreeDot from "../icons/ThreeDot";
import { EditIcon, FlagOff, SaveIcon, TrashIcon } from "lucide-react";
import Loader from "./Loader";
import { motion, AnimatePresence } from "framer-motion";
import HideEye from "../icons/HideEye";

const DropDownItem = ({
  postId = "",
  commentId = "",
  fewer,
  deleted = "",
  edit = "",
  isUser,
  editCommentHandler,
  deleteCommentHnadler,
  deletePost,
  saveComment,
  savePost,
  commented = false,
  isSaved,
  openDropdown,
  setOpenDropdown,
  mine = false,
  deleteCommunity,
  setReportModal,
  hidePostHandler,
  hideLoading,
}) => {
  const t = useTranslations();
  const dropdownRef = useRef(null);

  // Individual loading states
  const [loadingAction, setLoadingAction] = useState(null); // "save", "delete", "edit", etc.

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setOpenDropdown]);

  const handleAction = async (actionType, callback) => {
    setLoadingAction(actionType);
    try {
      await callback(); // Expecting callback to return a promise
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
      setOpenDropdown(false);
    }
  };

  const menuItemClasses =
    "flex items-center gap-3 px-4 py-2 text-sm rounded-md w-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-berry";

  return (
    <div
      className={`relative ${commented ? "" : mine ? "-top-3" : "top-3"} inline-block text-left`}
      ref={dropdownRef}
    >
      {/* Three Dot Button */}
      <button
        onClick={() => setOpenDropdown(!openDropdown)}
        className="inline-flex justify-center w-full p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-card-primary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-berry"
      >
        <ThreeDot />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {openDropdown && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute ltr:right-0 rtl:left-0 mt-2 w-48 rounded-xl bg-white dark:bg-dark-card-secondary border border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden z-50"
          >
            <div className="flex flex-col p-1">
              {/* Save Button */}
              {!mine && (
                <motion.button
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    handleAction("save", commentId ? saveComment : savePost)
                  }
                  className={`${menuItemClasses} text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
                  disabled={loadingAction === "save"}
                >
                  <SaveIcon className="text-blue-500" size={16} />
                  {loadingAction === "save" ? (
                    <Loader
                      spinnerColor="border-black dark:border-white"
                      spinnerSize="w-4 h-4"
                    />
                  ) : !isSaved ? (
                    t("Main.Save")
                  ) : (
                    t("Main.Unsave")
                  )}
                </motion.button>
              )}

              {/* Edit/Delete for User */}
              {isUser && commentId && (
                <>
                  <motion.button
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAction("edit", editCommentHandler)}
                    className={`${menuItemClasses} text-green-500 hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
                    disabled={loadingAction === "edit"}
                  >
                    <EditIcon size={16} />
                    {loadingAction === "edit" ? (
                      <Loader
                        spinnerColor="border-black dark:border-white"
                        spinnerSize="w-4 h-4"
                      />
                    ) : (
                      edit
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      handleAction("deleteComment", deleteCommentHnadler)
                    }
                    className={`${menuItemClasses} text-red-500 hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
                    disabled={loadingAction === "deleteComment"}
                  >
                    <TrashIcon size={16} />
                    {loadingAction === "deleteComment" ? (
                      <Loader
                        spinnerColor="border-black dark:border-white"
                        spinnerSize="w-4 h-4"
                      />
                    ) : (
                      deleted
                    )}
                  </motion.button>
                </>
              )}

              {/* Delete Post */}
              {postId && isUser && !commentId && (
                <motion.button
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAction("deletePost", deletePost)}
                  className={`${menuItemClasses} text-red-500 hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
                  disabled={loadingAction === "deletePost"}
                >
                  <TrashIcon size={16} />
                  {loadingAction === "deletePost" ? (
                    <Loader
                      spinnerColor="border-black dark:border-white"
                      spinnerSize="w-4 h-4"
                    />
                  ) : (
                    deleted
                  )}
                </motion.button>
              )}

              {/* Delete Community */}
              {!postId && !isUser && !commentId && (
                <motion.button
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    handleAction("deleteCommunity", deleteCommunity)
                  }
                  className={`${menuItemClasses} text-red-500 hover:bg-gray-200 dark:hover:bg-dark-card-primary`}
                  disabled={loadingAction === "deleteCommunity"}
                >
                  <TrashIcon size={16} />
                  {loadingAction === "deleteCommunity" ? (
                    <Loader
                      spinnerColor="border-black dark:border-white"
                      spinnerSize="w-4 h-4"
                    />
                  ) : (
                    deleted
                  )}
                </motion.button>
              )}

              {/* Report Button */}
              <motion.button
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setReportModal(true)}
                className={`${menuItemClasses} text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-card-primary cursor-pointer rounded-b-xl`}
              >
                <FlagOff size={16} />
                {t("Main.Report")}
              </motion.button>
              {postId && (
                <motion.button
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAction("hidepost", hidePostHandler)}
                  className={`${menuItemClasses} text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-card-primary cursor-pointer rounded-b-xl`}
                >
                  <HideEye size={16} />
                  {loadingAction === "hidepost" ? (
                    <Loader
                      spinnerColor="border-black dark:border-white"
                      spinnerSize="w-4 h-4"
                    />
                  ) : (
                    t("Main.Hide")
                  )}
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DropDownItem;
