"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react"; // default fallback icon
import Button from "./Button";

export default function NotFound({ 
  title = "Nothing Found", 
  message = "Try adjusting your filters or check back later.", 
  icon: Icon = FileText,
  action 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center py-16 px-4"
    >
      <div className="w-20 h-20 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-6">
        <Icon className="w-10 h-10 text-gray-400 dark:text-gray-500" />
      </div>
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
        {title}
      </h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-6">
        {message}
      </p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </motion.div>
  );
}
