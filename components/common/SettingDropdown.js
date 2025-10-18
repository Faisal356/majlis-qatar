import { useEffect, useState } from "react";
import { Moon, Sun, LogOut, User, Settings, Gem } from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import Image from "next/image";
import useAuthStore from "@/store/useAuthStore";
import { useTranslations } from "next-intl";

export default function SettingsDropdown({ logoutHandler }) {
  const t = useTranslations();
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const profileImage = useAuthStore((state) => state?.data?.profile_picture);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const isDark = theme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <div className="absolute top-13 ltr:right-0 rtl:left-0 w-56 sm:w-72 z-[999999] bg-white dark:bg-dark-card-primary rounded-lg shadow-sm p-4 space-y-4 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-dark-active-primary">
      {/* Profile Section */}
      <div className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-active-primary p-2 rounded-xl transition-colors">
        {!profileImage ? (
          <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        ) : (
          <Image
            src={profileImage}
            alt="Profile Picture"
            width={32}
            height={32}
            className="rounded-full w-8 h-8 object-cover"
          />
        )}

        <Link href="/profile" className="flex-1 text-sm font-medium">
          {t("Main.Profile.ProfileView")}
        </Link>
      </div>

      {/* Premium Section */}
      <div className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2A3236] p-2 rounded-xl transition-colors">
        <Gem className="w-5 h-5 text-purple-500" />
        <span className="text-sm font-medium">{t("Main.Profile.Premium")}</span>
        <span className="ml-auto text-xs bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 px-2 py-1 rounded-full">
          {t("Main.Profile.Upgrade")}
        </span>
      </div>

      {/* Dark Mode Toggle */}
      <div className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2A3236] cursor-pointer transition-colors">
        <div className="flex items-center space-x-3">
          {isDark ? (
            <Sun className="w-5 h-5 text-yellow-500" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
          <span className="text-sm font-medium">
            {isDark ? t("Main.Profile.LightMode") : t("Main.Profile.DarkMode")}
          </span>
        </div>
        <label className="inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={isDark === "light"}
            onChange={toggleTheme}
          />
          <div className="relative w-11 h-6 bg-gray-200 dark:bg-gray-600 rounded-full peer peer-checked:bg-blue-600 transition-colors">
            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
          </div>
        </label>
      </div>

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Settings Section */}
      <div className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2A3236] p-2 rounded-xl transition-colors">
        <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        <Link href="/settings" className="flex-1 text-sm font-medium">
          {t("Main.Profile.Settings")}
        </Link>
      </div>

      {/* Logout Section */}
      <div
        className="flex items-center space-x-3 cursor-pointer hover:bg-red-50 dark:hover:bg-[#2A3236] p-2 rounded-xl transition-colors group"
        onClick={logoutHandler}
      >
        <LogOut className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-500" />
        <span className="text-sm font-medium group-hover:text-red-500">
          {t("Main.Profile.Logout")}
        </span>
      </div>
    </div>
  );
}
