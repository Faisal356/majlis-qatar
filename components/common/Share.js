"use client";

import { useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { Share2, Sparkles } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const Share = forwardRef(({ shareCount = 0, shareAction, recent = false }, ref) => {
  const t = useTranslations();
  const locale = useLocale();

  const [optimisticCount, setOptimisticCount] = useState(shareCount);
  const [justShared, setJustShared] = useState(false);
  const [highlightCount, setHighlightCount] = useState(false);

  // Sync with server updates
  useEffect(() => {
    setOptimisticCount(shareCount);
  }, [shareCount]);

  // Expose triggerShare for external calls (e.g. Copy Link)
  useImperativeHandle(ref, () => ({
    triggerShare,
  }));

  const triggerShare = () => {
    setOptimisticCount((c) => c + 1);
    setJustShared(true);
    setHighlightCount(true);

    setTimeout(() => setJustShared(false), 600);
    setTimeout(() => setHighlightCount(false), 1500);
  };

  const handleClick = () => {
    if (shareAction) shareAction(); // only server-driven, no optimistic bump
  };

  const formattedCount = formatCompactNumber(optimisticCount, locale);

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

  return (
    <span
      onClick={handleClick}
      className="relative flex items-center gap-1 text-md hover:bg-haze hover:dark:bg-dark-active-primary cursor-pointer rounded-lg p-3 select-none"
    >
      {/* Spark Burst */}
      <AnimatePresence>
        {justShared && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1.6, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute -top-2 left-1/2 -translate-x-1/2 text-green-500"
          >
            <Sparkles size={20} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Icon */}
      <motion.div whileTap={{ scale: 0.85 }}>
        <Share2
          height={21}
          color={optimisticCount === 0 ? "#ADADAD" : "#10B981"}
        />
      </motion.div>

      {/* Count */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={optimisticCount}
          variants={countVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`inline-block transition-all duration-500 ${
            highlightCount ? "text-green-500 font-semibold" : "text-inherit font-normal"
          }`}
        >
          {formattedCount}
        </motion.span>
      </AnimatePresence>

      <span className="hidden lg:block">{!recent && t("Main.Share")}</span>
    </span>
  );
});

Share.displayName = "Share";

export default Share;
