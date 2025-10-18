"use client";

import { useRef, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import useClickOutside from "@/hooks/useClickOutside";
import useAuthStore from "@/store/useAuthStore";
import useGlobalStore from "@/store/useGlobalStore";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// Components
import Logo from "@/components/header/Logo";
import SearchBar from "@/components/header/SearchBar";
import MobileMenu from "@/components/header/MobileMenu";
import MobileMenuDropDown from "@/components/header/MobileMenuDropDown";
import PlusBlack from "@/components/icons/PlusBlack";
import NotificationIcon from "@/components/icons/Notification";
import NotificationDropDown from "@/components/header/NotificationDropDown";
import SettingsDropdown from "@/components/common/SettingDropdown";
import LoginModal from "@/components/Auth/Login";
import RegisterModal from "@/components/Auth/RegisterModal";
import ForgotPassword from "@/components/Auth/ForgotPassword";
import Verifications from "@/components/Auth/Verifications";
import { useNotificationsWithRead } from "@/hooks/useNotificationWithRead";
import { formatCompactNumber } from "@/lib/utils";
import { LogIn, Search, X, Globe } from "lucide-react";
import Modal from "../Modal/Modal";
import ForgotEmail from "../Auth/ForgotPasswordScreen/ForgotEmail";
import ResetPassword from "../Auth/ForgotPasswordScreen/ResetPassword";
import Image from "next/image";

const Header = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = pathname.includes("/en") ? "en" : "ar";
  const [filter, setFilter] = useState({ type: "", status: "" });

  const { unreadNotifications } = useNotificationsWithRead(filter);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setForgotPassword] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [otpStatus, setOtpStatus] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [verification, setVerification] = useState(false);
  const [forgotEmail, setForgotEmail] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);

  const ref = useRef();
  const isAuthenticated = useAuthStore((state) => state?.isAuthenticated);
  const user = useAuthStore((state) => state?.data);
  const logoutHandler = () => useAuthStore.getState().logout();
  const toggleSidebar = useGlobalStore((state) => state?.toggleSidebar);

  const changeLocale = (newLocale) => {
    window.location.href = pathname.replace(locale, newLocale);
  };

  useClickOutside(ref, () => {
    setShowProfile(false);
    setShowNotification(false);
  });

  const switchToRegister = () => {
    setShowLogin(false);
    setShowRegister(true);
    setForgotEmail(false);
    setVerification(false);
  };

  const switchToLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
    setForgotEmail(false);
    setVerification(false);
  };

  const switchToVerification = () => {
    setVerification(true);
    setShowRegister(false);
  };

  const switchToForgotEmail = () => {
    setForgotEmail(true);
    setShowLogin(false);
    setShowRegister(false);
  };

  const switchToResetPassword = () => {
    setResetPassword(true);
    setVerification(false);
  };

  // Sound + Vibration
  const soundRef = useRef(null);

  useEffect(() => {
    if (unreadNotifications.length > 0 && soundRef.current) {
      soundRef.current.play().catch(() => {});
      if ("vibrate" in navigator) {
        navigator.vibrate(200);
      }
    }
  }, [unreadNotifications.length]);

  return (
    <>
      <nav
        className="bg-white dark:bg-dark-secondary shadow-sm sticky top-0 z-[9999]"
        ref={ref}
      >
        {/* 🔊 Sound */}
        <audio
          ref={soundRef}
          src="data:audio/wav;base64,UklGRhQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YYQAAAAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//w=="
          preload="auto"
        />

        <div className="px-3 py-1.5 flex items-center justify-between gap-3">
          {/* Left: Logo & Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* ✅ Desktop / Tablet full logo */}
            <div className="hidden md:block">
              <Logo />
            </div>

            {/* ✅ Mobile: clickable first letter of logo */}
            <div className="md:hidden flex items-center justify-center">
              <Link
                href="/"
                className="text-2xl font-logo font-bold text-[#8A1538]"
              >
                M
              </Link>
            </div>

            {/* Mobile menu icon */}
            <div className="lg:hidden md:block">
              <MobileMenu onClick={toggleSidebar} />
            </div>
          </div>

          {/* Center: Search */}
          <div className="flex-1 flex justify-center">
            {/* Desktop search */}
            <div className="hidden lg:block w-full max-w-md">
              <SearchBar
                placeholder={t("TopBar.SearchMajlis")}
                className="rounded-full bg-gray-100 border border-gray-300 dark:bg-dark-half-secondary px-3 py-1"
              />
            </div>

            {/* Mobile search toggle */}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setShowMobileSearch(true)}
                className="p-2 rounded-full bg-rock dark:bg-dark-half-secondary"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-2">
            {/* 🌐 Language */}
            <button
              onClick={() => changeLocale(locale === "en" ? "ar" : "en")}
              className="p-2 rounded-full bg-rock dark:bg-dark-half-secondary flex items-center justify-center"
            >
              <Globe className="h-5 w-5" />
            </button>

            {isAuthenticated ? (
              <>
                {/* ➕ Create Post */}
                <Link href="/createpost">
                  <button className="p-2 rounded-full bg-rock dark:bg-dark-half-secondary">
                    <PlusBlack className="h-5 w-5" />
                  </button>
                </Link>

                {/* 🔔 Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotification((prev) => !prev)}
                    className="p-2 rounded-full bg-rock dark:bg-dark-half-secondary relative"
                  >
                    <AnimatePresence>
                      {unreadNotifications.length > 0 && (
                        <motion.span
                          key={unreadNotifications.length}
                          initial={{ scale: 0.9, opacity: 0.6 }}
                          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="absolute -top-1 -right-1 flex items-center justify-center text-[10px] h-4 w-6 rounded-full bg-berry text-white font-bold shadow-md"
                        >
                          {unreadNotifications.length > 9
                            ? `${formatCompactNumber(9, locale)}+`
                            : formatCompactNumber(
                                unreadNotifications.length,
                                locale
                              )}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <NotificationIcon className="h-5 w-5" />
                  </button>

                  {showNotification && (
                    <NotificationDropDown
                      hideAll={() => setShowNotification(false)}
                      filter={filter}
                      setFilter={setFilter}
                    />
                  )}
                </div>

                {/* 👤 Profile */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfile((prev) => !prev)}
                    className="flex items-center"
                  >
                    <Image
                      src={user?.profile_picture}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full"
                      alt="User profile"
                    />
                  </button>
                  {showProfile && (
                    <SettingsDropdown logoutHandler={logoutHandler} />
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="p-2 rounded-full bg-[#8A1538] text-white"
              >
                <LogIn className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* ✅ Mobile Search Overlay */}
        <AnimatePresence>
          {showMobileSearch && (
            <motion.div
              initial={{ y: "-100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="fixed inset-0 z-[10000] bg-black/40 flex flex-col"
            >
              <div className="bg-white dark:bg-dark-secondary p-2 flex justify-center items-center gap-2">
                <SearchBar
                  placeholder={t("TopBar.SearchMajlis")}
                  autoFocus
                  className="w-full rounded-full bg-gray-100 border border-gray-300 dark:bg-dark-half-secondary px-3 py-1"
                />
                <button
                  onClick={() => setShowMobileSearch(false)}
                  className="p-2 rounded-full bg-gray-200 dark:bg-dark-half-secondary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div
                className="flex-1"
                onClick={() => setShowMobileSearch(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Dropdown */}
        <div className="md:hidden">
          <MobileMenuDropDown />
        </div>

        {/* Modals */}
        <LoginModal
          open={showLogin}
          setOpen={setShowLogin}
          onRegisterClick={switchToRegister}
          onForgotEmailClick={switchToForgotEmail}
        />
        <RegisterModal
          open={showRegister}
          setOpen={setShowRegister}
          onSignInClick={switchToLogin}
          onClickVerify={switchToVerification}
          otpStatus={otpStatus}
          setOtpStatus={setOtpStatus}
        />
        <Verifications
          open={verification}
          setOpen={setVerification}
          setOtpStatus={setOtpStatus}
          onRegisterClick={switchToRegister}
          onResetPasswordClick={switchToResetPassword}
          mode={resetPassword ? "reset" : "register"} // 👈 smart switch
        />
        <ForgotEmail
          open={forgotEmail}
          setOpen={setForgotEmail}
          onSignInClick={switchToLogin}
          onClickVerify={switchToVerification}
        />
        <ResetPassword
          open={resetPassword}
          setOpen={setResetPassword}
          onSignInClick={switchToLogin}
        />
      </nav>
    </>
  );
};

export default Header;
