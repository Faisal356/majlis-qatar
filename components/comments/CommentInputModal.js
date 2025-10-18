"use client";

import { useRef, useState, useEffect } from "react";
import { ImageIcon, ImagePlay, TypeIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Loader from "../common/Loader";
import EmojiPicker from "emoji-picker-react";
import EmojiReact from "../icons/EmojiReact";
import Modal from "../Modal/Modal";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";

const CommentInputModal = ({
  formData,
  setFormData,
  onClick,
  loading,
  commentModal,
  setCommentModal,
  isFocused,
  setIsFocused,
}) => {
  const t = useTranslations();
  const { theme } = useTheme();
  const [isInteractingWithPicker, setIsInteractingWithPicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const pickerRef = useRef(null);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, content: e.target.value }));
  };

  const handleEmojiClick = (emojiData) => {
    setFormData((prev) => ({
      ...prev,
      content: prev.content + emojiData.emoji,
    }));
  };

  const handleBlur = () => {
    setTimeout(() => {
      if (
        formData?.content.trim() === "" &&
        !isInteractingWithPicker &&
        !showEmojiPicker
      ) {
        setIsFocused(false);
      }
    }, 150);
  };

  // ✅ Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showEmojiPicker]);

  return (
    <Modal
      show={commentModal}
      maxWidth="2xl"
      onClose={() => setCommentModal(false)}
      modalTitle={
        <h2 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
          {t("Main.Comment")}
        </h2>
      }
    >
      <div className="w-full bg-white mt-2 dark:bg-dark-input text-monsoon dark:text-white px-3 py-1.5 relative">
        <textarea
          placeholder={t("Main.JoinTheConversation")}
          value={formData?.content}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={() => setIsFocused(true)}
          rows={isFocused ? 3 : 1}
          className="w-full bg-transparent outline-none resize-none text-sm"
        />

        <div className="flex justify-between items-center mt-2 relative">
          {/* Icons */}
          <div className="flex items-center gap-3">
            <ImageIcon className="w-5 h-5" />
            <ImagePlay className="w-5 h-5" />
            <TypeIcon className="w-5 h-5" />

            {/* Emoji Toggle */}
            <div className="relative" ref={pickerRef}>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  setShowEmojiPicker((prev) => !prev);
                }}
                className={`flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 cursor-pointer shadow-sm
                  ${
                    showEmojiPicker
                      ? "bg-[#8A1538] text-white scale-110 shadow-md"
                      : "bg-gray-100 dark:bg-gray-800 hover:bg-[#8A1538]/10"
                  }`}
              >
                <EmojiReact
                  size={22}
                  className={`transition-colors ${
                    showEmojiPicker
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-300"
                  }`}
                />
              </div>

              {/* ✅ Anchored Emoji Picker under the button */}
              <AnimatePresence>
                {showEmojiPicker && (
                  <motion.div
                    key={theme}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute lg:top-10 top-12 lg:left-0 -left-16 z-[99]"
                    onMouseEnter={() => setIsInteractingWithPicker(true)}
                    onMouseLeave={() => setIsInteractingWithPicker(false)}
                  >
                    <EmojiPicker
                      onEmojiClick={(emojiData) => {
                        handleEmojiClick(emojiData);
                      }}
                      height={350}
                      width={300}
                      theme={theme === "dark" ? "dark" : "light"}
                      previewConfig={{ showPreview: false }}
                      searchPlaceHolder="Search emoji..."
                      skinTonesDisabled={false}
                      emojiStyle="native"
                      lazyLoadEmojis={true}
                      categories={[
                        { category: "suggested", name: "⭐ Favorites" },
                        { category: "smileys_people", name: "😀 Smileys" },
                        { category: "animals_nature", name: "🐻 Nature" },
                        { category: "food_drink", name: "🍔 Food" },
                        { category: "travel_places", name: "✈️ Travel" },
                        { category: "activities", name: "⚽ Activities" },
                        { category: "objects", name: "💡 Objects" },
                        { category: "symbols", name: "🔣 Symbols" },
                        { category: "flags", name: "🚩 Flags" },
                      ]}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFormData({ ...formData, content: "" });
                setShowEmojiPicker(false);
              }}
               className="bg-gray-200 dark:bg-gray-700 text-black dark:text-white px-4 py-1 text-sm rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              {t("Main.Cancel")}
            </button>
            <button
              onClick={onClick}
              disabled={formData?.content.trim() === ""}
              className={`px-3 py-1 text-sm rounded-full ${
                formData?.content.trim()
                  ? "bg-berry text-white disabled:text-gray-800"
                  : "bg-haze text-black cursor-not-allowed"
              }`}
            >
              {loading ? <Loader /> : t("Main.Comment")}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CommentInputModal;
