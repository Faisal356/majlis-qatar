"use client";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";
import Button from "./Button";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

/**
 * Fancy Error component with animations and beautiful styling
 * @param {Object} props
 * @param {React.ReactNode} props.children - Error message to display
 * @param {string} [props.title="Oops! Something went wrong"] - Custom error title
 */
const Error = ({ children, title = "Oops! Something went wrong" }) => {
  const router = useRouter();
  const t = useTranslations();

  return (
    <div className="flex justify-center items-center min-h-[70vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative flex flex-col items-center justify-center gap-6 
        w-full max-w-md rounded-2xl shadow-sm p-10
        bg-gradient-to-br via-red-200/70 to-red-300/10
        backdrop-blur-xl border border-red-100"
      >
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="p-5 bg-red-100 rounded-full shadow-sm"
        >
          <AlertTriangle className="w-14 h-14 text-red-500" />
        </motion.div>

        {/* Title */}
        <h2 className="text-3xl font-extrabold text-gray-900 drop-shadow-sm text-center">
          {t("PopUp.OopsSomething")}
        </h2>

        {/* Error Message */}
        <p className="text-gray-700 text-center text-lg leading-relaxed">
          {children}
        </p>

        {/* Try Again Button */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            type="button"
            onClick={() => router.refresh()}
            className="w-full h-12 flex items-center justify-center gap-2 
            text-base font-semibold rounded-xl shadow-md
            bg-berry text-white"
          >
            <RefreshCcw className="w-5 h-5" />
            {t("PopUp.TryAgain")}
          </Button>
        </motion.div>

        {/* Decorative Glow Effect */}
        <div className="absolute -z-10 w-72 h-72 bg-red-300/20 rounded-full blur-3xl" />
      </motion.div>
    </div>
  );
};

export default Error;
