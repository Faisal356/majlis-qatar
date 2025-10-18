"use client";

import { useState, useEffect } from "react";
import { ThumbsDown, Sparkles } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import useAuthStore from "@/store/useAuthStore";

const Dislike = ({
  height = 21,
  dislikeAction,
  isDisliked,
  dislikeCount = 0,
  recent = false,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const [prevCount, setPrevCount] = useState(dislikeCount);
  const [justDisliked, setJustDisliked] = useState(false);
  const [highlightCount, setHighlightCount] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const currentUser = useAuthStore((state) => state.data);
  const isLoggedIn = !!currentUser?.id;

  useEffect(() => {
    if (dislikeCount > prevCount) {
      setJustDisliked(true);
      setHighlightCount(true);
      setTimeout(() => setJustDisliked(false), 600);
      setTimeout(() => setHighlightCount(false), 1500);
    }
    setPrevCount(dislikeCount);
  }, [dislikeCount, prevCount]);

  const formattedCount = formatCompactNumber(dislikeCount, locale);

  const countVariants = {
    initial: { y: -8, opacity: 0, scale: 0.9 },
    animate: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: { type: "spring", stiffness: 500, damping: 20 },
    },
    exit: { y: 8, opacity: 0, scale: 0.9 },
  };

  const handleDislike = () => {
    if (!isLoggedIn) {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2000);
      return;
    }
    dislikeAction();
  };

  return (
    <span
      onClick={handleDislike}
      className="relative flex items-center gap-1 text-md hover:bg-haze hover:dark:bg-dark-active-primary cursor-pointer rounded-lg p-3 select-none"
    >
      {/* Spark Burst */}
      <AnimatePresence>
        {justDisliked && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute -top-2 left-1/2 -translate-x-1/2 text-red-600"
          >
            <Sparkles size={20} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dislike Button */}
      <motion.div
        whileTap={{ scale: isLoggedIn ? 0.85 : 1 }}
        className="rounded-full"
      >
        <ThumbsDown height={height} color={isDisliked ? "#B91C1C" : "#ADADAD"} />
      </motion.div>

      {/* Count Animation */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={dislikeCount}
          variants={countVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`inline-block transition-all duration-500 ${
            highlightCount ? "text-red-600 font-semibold" : "text-inherit font-normal"
          }`}
        >
          {formattedCount}
        </motion.span>
      </AnimatePresence>

      <span className="hidden lg:block">{!recent && t("Main.Dislike")}</span>

      {/* Tooltip */}
  <AnimatePresence>
          {showTooltip && !isLoggedIn && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 bg-berry text-white px-3 py-2 rounded-lg text-xs shadow-lg whitespace-nowrap"
            >
              {t("PopUp.LoginToDislikePost")}
            </motion.div>
          )}
        </AnimatePresence>
    </span>
  );
};

export default Dislike;
