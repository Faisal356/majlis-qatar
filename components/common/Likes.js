"use client";

import { useState, useEffect } from "react";
import { ThumbsUp, Sparkles } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import useAuthStore from "@/store/useAuthStore";

const Likes = ({
  height = 21,
  likeAction,
  isLiked,
  likeCount = 0,
  recent = false,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const [prevCount, setPrevCount] = useState(likeCount);
  const [justLiked, setJustLiked] = useState(false);
  const [highlightCount, setHighlightCount] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const currentUser = useAuthStore((state) => state.data);
  const isLoggedIn = !!currentUser?.id;

  // 🎉 Confetti settings
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const particleCount = isMobile ? 10 : 16;
  const particleSize = isMobile ? 5 : 7;
  const spread = isMobile ? 55 : 100;

  useEffect(() => {
    if (likeCount > prevCount) {
      setJustLiked(true);
      setHighlightCount(true);
      setTimeout(() => setJustLiked(false), 1000);
      setTimeout(() => setHighlightCount(false), 1500);
    }
    setPrevCount(likeCount);
  }, [likeCount, prevCount]);

  const formattedCount = formatCompactNumber(likeCount, locale);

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

  const handleLike = () => {
    if (!isLoggedIn) {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2000);
      return;
    }
    likeAction();
  };

  return (
    <div className="relative flex items-center">
      <span
        onClick={handleLike}
        className={`relative flex items-center gap-1 text-md hover:bg-haze hover:dark:bg-dark-active-primary cursor-pointer rounded-lg p-3 select-none ${
          !isLoggedIn ? "opacity-70" : ""
        }`}
      >
        {/* ✨ Blue Starburst */}
        <AnimatePresence>
          {justLiked && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.3, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute -top-2 left-1/2 -translate-x-1/2 text-blue-500 z-20"
            >
              <Sparkles size={22} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 🎉 Confetti Burst */}
        <AnimatePresence>
          {justLiked &&
            Array.from({ length: particleCount }).map((_, i) => {
              const angle = (i / particleCount) * 360;
              const distance = spread * (0.6 + Math.random() * 0.4);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: Math.cos((angle * Math.PI) / 180) * distance,
                    y: Math.sin((angle * Math.PI) / 180) * distance,
                    scale: 0,
                  }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="absolute left-1/2 top-1/2 rounded-full"
                  style={{
                    width: particleSize,
                    height: particleSize,
                    backgroundColor: [
                      "#2563EB", // blue
                      "#FACC15", // yellow
                      "#22C55E", // green
                      "#EC4899", // pink
                      "#F97316", // orange
                      "#8B5CF6", // purple
                    ][i % 6],
                  }}
                />
              );
            })}
        </AnimatePresence>

        {/* 👍 Like Button */}
        <motion.div
          whileTap={{ scale: isLoggedIn ? 0.85 : 1 }}
          animate={justLiked ? { scale: [1, 1.15, 1] } : {}}
          transition={{ duration: 0.4 }}
          className="rounded-full relative z-10"
        >
          <ThumbsUp height={height} color={isLiked ? "#2563EB" : "#ADADAD"} />
        </motion.div>

        {/* 🔢 Count Animation */}
        <AnimatePresence mode="popLayout">
          <motion.span
            key={likeCount}
            variants={countVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={`inline-block transition-all duration-500 ${
              highlightCount
                ? "text-blue-500 font-semibold"
                : "text-inherit font-normal"
            }`}
          >
            {formattedCount}
          </motion.span>
        </AnimatePresence>

        <span className="hidden lg:block">{!recent && t("Main.Like")}</span>
      </span>

      {/* 🔒 Tooltip */}
       <AnimatePresence>
          {showTooltip && !isLoggedIn && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 bg-berry text-white px-3 py-2 rounded-lg text-xs shadow-lg whitespace-nowrap"
            >
              {t("PopUp.LoginToLikePost")}
            </motion.div>
          )}
        </AnimatePresence>
    </div>
  );
};

export default Likes;
