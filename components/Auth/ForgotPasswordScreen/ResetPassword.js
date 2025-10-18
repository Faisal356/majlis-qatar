import InputField from "@/components/FormControls/InputField";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Loader from "@/components/common/Loader";
import AuthService from "@/services/AuthService";
import { toast } from "react-toastify";
import Modal from "@/components/Modal/Modal";

const ResetPassword = ({ open, setOpen, onSignInClick }) => {
  const t = useTranslations();
  const [loading, setLoading] = useState(false);

  const reset_token =
    typeof window !== "undefined" ? localStorage.getItem("reset_token") : "";

  const [formData, setFormData] = useState({
    reset_token: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ✅ validation states
  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      reset_token: reset_token || "",
    }));
  }, [reset_token]);

  const validatePassword = (password, confirmPassword) => {
    let newPasswordError = "";
    let confirmPasswordError = "";

    if (password && password.length < 8) {
      newPasswordError = t("Auth.PasswordMinLength");
    } else if (password && !/[A-Z]/.test(password)) {
      newPasswordError = t("Auth.PasswordUppercase");
    } else if (password && !/[0-9]/.test(password)) {
      newPasswordError = t("Auth.PasswordNumber");
    }

    if (confirmPassword && confirmPassword !== password) {
      confirmPasswordError = t("Auth.PasswordsDoNotMatch");
    }

    setErrors({
      newPassword: newPasswordError,
      confirmPassword: confirmPasswordError,
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    const updatedData = { ...formData, [id]: value };
    setFormData(updatedData);
    validatePassword(updatedData.newPassword, updatedData.confirmPassword);
  };

  const resetHandler = async (e) => {
    e.preventDefault();
    if (errors.newPassword || errors.confirmPassword) {
      toast.error(t("Auth.FixErrorsBeforeSubmit"));
      return;
    }

    const { confirmPassword, ...payload } = formData;
    setLoading(true);
    try {
      const response = await AuthService.resetPassword(payload);
      if (response.status === "success") {
        toast.success(t("Auth.RestPassSuccess"));
        onSignInClick();
        setOpen(false);
        localStorage.removeItem("Identifier");
        localStorage.removeItem("reset_token");
      }
    } catch (error) {
      toast.error(t("Auth.ResetPassFail"));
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
      <button
        onClick={onSignInClick}
        className="absolute left-4 right-4 top-4 cursor-pointer"
      >
        <Image src="/images/back.svg" alt="back" width={32} height={32} />
      </button>

      <form
        onSubmit={resetHandler}
        className="flex flex-col items-center w-full px-6 sm:px-12 py-8 text-center space-y-10"
      >
        <div className="space-y-2 w-full">
          <h2 className="text-2xl font-bold text-black dark:text-white">
            {t("Auth.ResetYourPassword")}
          </h2>
          <p className="text-[#888888] dark:text-white text-sm text-center">
            {t("Auth.CreateNewPasswordDescription")}
          </p>
        </div>

        <div className="space-y-4 w-full">
          {/* New Password */}
          <div className="w-full text-left relative">
            <InputField
              id="newPassword"
              label={t("Auth.Password")}
              required
              value={formData.newPassword}
              onChange={handleChange}
              type={showPassword ? "text" : "password"}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute rtl:left-3 ltr:right-3 top-3 text-[#6d6d6d]"
            >
              <Image
                src={showPassword ? "/images/passShow.svg" : "/images/passHide.svg"}
                alt="togglePassword"
                width={17}
                height={17}
              />
            </button>
            {errors.newPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.newPassword}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="w-full text-left relative">
            <InputField
              id="confirmPassword"
              label={t("Auth.ConfirmPassword")}
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              type={showConfirmPassword ? "text" : "password"}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute rtl:left-3 ltr:right-3 top-3 text-[#6d6d6d]"
            >
              <Image
                src={
                  showConfirmPassword ? "/images/passShow.svg" : "/images/passHide.svg"
                }
                alt="togglePassword"
                width={17}
                height={17}
              />
            </button>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={!formData.confirmPassword || loading}
          className="w-full h-11 disabled:bg-disabled dark:disabled:bg-dark-input disabled:cursor-not-allowed mt-6 text-white rounded-full py-2.5 font-medium bg-[#70102d] cursor-pointer"
        >
          {loading ? <Loader /> : t("Auth.Reset")}
        </button>
      </form>
    </Modal>
  );
};

export default ResetPassword;
