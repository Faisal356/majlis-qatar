"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const Comments = ({ commentCount = 0, recent = false }) => {
  const t = useTranslations();
  const locale = useLocale();
  const [prevCount, setPrevCount] = useState(commentCount);
  const [animateCount, setAnimateCount] = useState(false);

  useEffect(() => {
    if (commentCount > prevCount) {
      setAnimateCount(true);
      setTimeout(() => setAnimateCount(false), 600); // duration of animation
    }
    setPrevCount(commentCount);
  }, [commentCount, prevCount]);

  const formattedCount = formatCompactNumber(commentCount, locale);

  return (
    <span className="relative flex items-center gap-1 text-md hover:bg-haze hover:dark:bg-dark-active-primary cursor-pointer rounded-lg p-3 select-none">
      {/* Icon Animation */}
      <motion.div
        animate={animateCount ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.6 }}
      >
        <MessageCircle height={21} color={commentCount === 0 ? "#ADADAD" : "red"} />
      </motion.div>

      {/* Count Animation */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={commentCount} // ensures animation on value change
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className={animateCount ? "text-red-500 font-semibold" : ""}
        >
          {formattedCount}
        </motion.span>
      </AnimatePresence>

      <span className="hidden lg:block">{!recent && t("Main.Comments")}</span>
    </span>
  );
};

export default Comments;
