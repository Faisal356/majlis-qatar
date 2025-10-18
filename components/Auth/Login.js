import React, { useEffect, useState } from "react";
import Image from "next/image";
import Modal from "@/components/Modal/Modal";
import InputField from "@/components/FormControls/InputField";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import Loader from "../common/Loader";
import useAuthStore from "@/store/useAuthStore";
import AuthService from "@/services/AuthService";
import { GoogleLogin } from "@react-oauth/google";

export default function LoginModal({
  open,
  setOpen,
  onRegisterClick,
  onForgotEmailClick
}) {
  const t = useTranslations();

  const [loading, setLoading] = useState(false);
  const [deviceToken, setDeviceToken] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    device_token: null,
    platform: "web",
  });

  useEffect(() => {
    const token = localStorage.getItem("FCMToken");
    setDeviceToken(token);
  }, []);

  useEffect(() => {
    if (deviceToken) {
      setFormData((prev) => ({ ...prev, device_token: deviceToken }));
    }
  }, [deviceToken]);

  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const loginHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await AuthService.login(formData);
      if (response.status === "success") {
        toast.success(t("Auth.LoginSuccessFull"));
        useAuthStore.getState().setUser(response.data);
        setFormData({});
        setOpen(false);
      }
    } catch (error) {
      if (error?.response?.data?.message === "Invalid Credentials") {
        toast?.error(t("Auth.InvalidCredentials"));
      } else {
        toast?.error(t("Auth.LoginFailed"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={open}
      maxWidth="md"
      onClose={() => setOpen(false)}
      modalTitle={null}
    >
      <div className="flex flex-col items-center w-full px-6 sm:px-12 py-6 text-center space-y-6">
        <h2 className="text-2xl font-bold text-black dark:text-white">
          {t("Auth.login")}
        </h2>

        <form
          onSubmit={loginHandler}
          className="flex items-center flex-col gap-4 w-full"
        >
          <div className="w-full text-left">
            <InputField
              id="email"
              label={t("Auth.EmailOrUsername")}
              required
              value={formData?.email}
              onChange={handleChange}
              type="text"
              name="email"
            />
          </div>
          <div className="w-full text-left">
            <div className="relative">
              <InputField
                id="password"
                label={t("Auth.Password")}
                required
                value={formData?.password}
                onChange={handleChange}
                type={showPass ? "text" : "password"}
                name="password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute rtl:left-3 ltr:right-3 top-3 text-[#6d6d6d]"
              >
                <Image
                  src={showPass ? "/images/passShow.svg" : "/images/passHide.svg"}
                  alt={showPass ? "showPassword" : "hidePassword"}
                  width={17}
                  height={17}
                />
              </button>
            </div>
          </div>

          <div className="text-right text-xs w-full">
            <a
              href="#"
              onClick={onForgotEmailClick}
              className="text-[#8A1538] dark:text-red-200 hover:underline"
            >
              {t("Auth.ForgotPassword")}
            </a>
          </div>

          <button
            type="submit"
            disabled={!formData?.email || !formData?.password || loading}
            className="w-full h-11 mt-6 disabled:bg-disabled dark:disabled:bg-dark-input disabled:cursor-not-allowed cursor-pointer bg-[#8A1538] text-white rounded-full font-medium"
          >
            {loading ? <Loader /> : t("Auth.login")}
          </button>

          <div className="flex items-center w-full gap-2">
            <div className="flex-grow h-[2px] bg-[#d4d4d4]" />
            <span className="text-[#A4A4A4] text-sm">{t("Auth.OR")}</span>
            <div className="flex-grow h-[2px] bg-[#d4d4d4]" />
          </div>

          <div className="w-full space-y-1.5">
            {/* ✅ Custom styled Google Login button */}
            <GoogleLogin
              onSuccess={async (resp) => {
                try {
                  const response = await AuthService.googleLogin({
                    id_token: resp.credential,
                    platform: "web",
                    device_token: deviceToken,
                  });
                  if (response?.status === "success") {
                    useAuthStore.getState().setUser(response.data);
                    toast.success(t("Auth.LoginSuccessFull"));
                    setOpen(false);
                  } else {
                    toast.error(t("Auth.ServerAuthFailed"));
                  }
                } catch (error) {
                  toast.error(t("Auth.LoginFailed"));
                }
              }}
              onError={() => toast.error("Google login failed")}
              render={(renderProps) => (
                <button
                  type="button"
                  onClick={renderProps.onClick}
                  disabled={renderProps.disabled}
                  className="w-full h-11 flex items-center justify-center gap-2 border border-[#d4d4d4] rounded-full py-2 px-4 text-sm font-medium"
                >
                  <Image
                    alt="google"
                    src="/images/google.svg"
                    width={20}
                    height={20}
                  />
                  <span>{t("Auth.ContinueWithGoogle")}</span>
                </button>
              )}
            />
          </div>
        </form>

        <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-50 mt-2">
          <span>{t("Auth.NewToMajlis")}</span>
          <a
            href="#"
            onClick={onRegisterClick}
            className="text-red-900 dark:text-red-200 font-medium hover:underline"
          >
            {t("Auth.SignUp")}
          </a>
        </p>
      </div>
    </Modal>
  );
}
