import Image from "next/image";

// Utility function to clean text from HTML and encoded entities
const cleanText = (text) => {
  if (!text) return "";
  const withoutTags = text.replace(/<[^>]*>/g, "").trim();
  const textArea = typeof window !== "undefined" ? document.createElement("textarea") : null;
  if (textArea) {
    textArea.innerHTML = withoutTags;
    return textArea.value.replace(/&[a-z#0-9]+;/gi, ""); // remove leftover entities if any
  }
  // Fallback for SSR
  return withoutTags.replace(/&[a-z#0-9]+;/gi, "");
};

const SettingItem = ({ label, value, textSize = "text-sm" }) => {
  return (
    <div className="flex justify-between items-center p-4 gap-4 cursor-pointer border-b border-gray-100 dark:border-b-gray-900 dark:border-gray-700 dark:bg-dark-primary transition-colors">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between w-full">
        <p className={`${textSize} flex-1 text-gray-900 dark:text-gray-100`}>
          {cleanText(label)}
        </p>
        {value && (
          <p className="text-gray-500 flex-2 dark:text-white text-xs hover:text-berry transition-colors">
            {cleanText(value)}
          </p>
        )}
      </div>
      <span className="transform transition-transform duration-300 ease-in-out ltr:rotate-0 rtl:rotate-180">
        <Image src="/images/chevRight.svg" alt="right icon" width={7} height={7} />
      </span>
    </div>
  );
};

export default SettingItem;
