import { useState, useRef, useEffect } from "react";
import ChevronIcon from "@/components/icons/Chevron";
import Users from "@/components/icons/Uesrs";
import { useTranslations } from "next-intl";

const CommunitySelect = ({ community, setCommunity, data,sharePost=false }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef(null);

  // Find selected community data
  const selectedCommunity = data?.find(item => item.id === community);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setIsFocused(!isOpen);
  };

  const handleSelect = (item) => {
    setCommunity(item.id);
    setIsOpen(false);
    setIsFocused(false);
  };

  return (
    <div className={`relative w-full ${sharePost ? "w-full":"lg:max-w-2/6"} group`} ref={dropdownRef}>
      {/* Users Icon */}
      <span className="absolute rtl:right-3 ltr:left-3 top-1/2 transform -translate-y-1/2 text-gray-500 z-10">
        <Users />
      </span>

      {/* Custom Select Button */}
      <button
        type="button"
        aria-label={t("Main.SelectCommunity")}
        className="w-full bg-[#FFFFFF] dark:bg-[#2C2C2C] border border-gray-200 dark:border-[#c7c7c7] rounded-lg px-10 py-3 text-left text-black dark:text-white text-sm font-medium"
        onClick={handleToggle}
      >
        <div className="flex items-center space-x-3">
          {selectedCommunity?.iconUrl ? (
            <img
              src={selectedCommunity.iconUrl}
              alt={selectedCommunity.name}
              className="w-5 h-5 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0" />
          )}
          <span className={selectedCommunity ? "text-black dark:text-white" : "text-black dark:text-white"}>
            {selectedCommunity ? selectedCommunity.name : t("Main.SelectCommunity")}
          </span>
        </div>
      </button>

      {/* Chevron Icon */}
      <span
        className={`absolute rtl:left-3 ltr:right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none transition-transform duration-200 ${
          isFocused ? "rotate-180" : "rotate-0"
        }`}
      >
        <ChevronIcon />
      </span>

      {/* Custom Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#222222] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          {/* Default Option */}
          <button
            type="button"
            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-[#2a3236] transition-colors flex items-center space-x-3 text-gray-500"
          >
            <div className="w-5 h-5 rounded-full text bg-gray-300 dark:bg-gray-600 flex-shrink-0" />
            <span>{t("Main.SelectCommunity")}</span>
          </button>

          {/* Community Options */}
          {data?.length > 0 &&
            data?.map((item, index) => (
              <button
                key={index + 1}
                type="button"
                className={`w-full cursor-pointer px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-[#2a3236] transition-colors flex items-center space-x-3 ${
                  community === item.id ? 'bg-gray-50 dark:bg-[#2a3236]' : ''
                }`}
                onClick={() => handleSelect(item)}
              >
                {item.iconUrl ? (
                  <img
                    src={item.iconUrl}
                    alt={item.name}
                    className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0" />
                )}
                <span className="text-gray-800 dark:text-white font-medium">
                  {item.name}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

export default CommunitySelect;