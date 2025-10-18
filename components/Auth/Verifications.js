import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Modal from "@/components/Modal/Modal";
import Loader from "../common/Loader";
import AuthService from "@/services/AuthService";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";
import useAuthStore from "@/store/useAuthStore";

export default function Verifications({
  open,
  setOpen,
  mode = "register", // "register" | "reset" | "update"
  setOtpStatus = () => {},
  onRegisterClick = () => {},
  onResetPasswordClick = () => {},
}) {
  const t = useTranslations();
  const inputs = useRef([]);
  const formRef = useRef(null);
  const [timer, setTimer] = useState(59);
  const [isResendActive, setIsResendActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const { updateUser } = useAuthStore();

  // ✅ Avoid SSR localStorage issues
  const email =
    typeof window !== "undefined" ? localStorage.getItem("Email") : "";
  const phone =
    typeof window !== "undefined" ? localStorage.getItem("Phone") : "";
  const identifier =
    typeof window !== "undefined" ? localStorage.getItem("Identifier") : "";

  const [formData, setFormData] = useState({
    email: "",
    phone_number: "",
    otp: "",
  });

  const [formDataForgot, setFormDataForgot] = useState({
    identifier: "",
    otp: "",
  });

  // ✅ Sync forgot identifier
  useEffect(() => {
    if (mode === "reset") {
      setFormDataForgot((prev) => ({
        ...prev,
        identifier: identifier || "",
      }));
    }
  }, [identifier, mode]);

  // ✅ Sync formData with storage
  useEffect(() => {
    if (mode === "update") {
      setFormData((prev) => ({
        ...prev,
        email: email || "",
        phone_number: phone || "",
      }));
    }
  }, [email, phone, mode]);

  // ✅ Handle OTP input
  const handleChange = (e, index) => {
    const value = e.target.value;
    if (!/^\d$/.test(value)) {
      e.target.value = "";
      return;
    }
    e.target.value = value;

    const otpArray = inputs.current.map((input) => input?.value || "");
    const otpValue = otpArray.join("");

    if (mode === "reset") {
      setFormDataForgot((prev) => ({ ...prev, otp: otpValue }));
    } else {
      setFormData((prev) => ({ ...prev, otp: otpValue }));
    }

    // Auto-focus next input
    if (index < inputs.current.length - 1) {
      setTimeout(() => inputs.current[index + 1]?.focus(), 10);
    }

    // ✅ Auto-submit if 6 digits filled
    if (otpValue.length === 6) {
      setTimeout(() => formRef.current?.requestSubmit(), 100);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      setTimeout(() => inputs.current[index - 1]?.focus(), 10);
    }
  };

  // ✅ Handle OTP paste (auto-fill all boxes)
  const handlePaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return;

    pasteData.split("").forEach((char, i) => {
      if (inputs.current[i]) {
        inputs.current[i].value = char;
      }
    });

    if (mode === "reset") {
      setFormDataForgot((prev) => ({ ...prev, otp: pasteData }));
    } else {
      setFormData((prev) => ({ ...prev, otp: pasteData }));
    }

    // ✅ Auto-submit after paste
    setTimeout(() => formRef.current?.requestSubmit(), 100);
  };

  // ✅ resend timer
  useEffect(() => {
    let interval = null;
    if (open) {
      setTimer(59);
      setIsResendActive(false);
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsResendActive(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [open]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!isResendActive) return;
    setTimer(59);
    setIsResendActive(false);

    const payload =
      mode === "reset"
        ? { type: "identifier", value: formDataForgot.identifier }
        : formData.email
        ? { type: "email", value: formData.email }
        : { type: "phone", value: formData.phone_number };

    try {
      const res = await AuthService.sendOTP(payload);
      if (res?.status === "success") {
        if (mode === "reset") {
          toast.success(t("Auth.SendOTPIdentifier"));
        } else if (formData?.email) {
          toast.success(t("Auth.SendOTPEmail"));
          localStorage.setItem("Email", formData.email);
        } else {
          toast.success(t("Auth.SendOTPPhone"));
          localStorage.setItem("Phone", formData.phone_number);
        }
      }
    } catch (error) {
      toast.error(t("Auth.OTPFailed"));
    }
  };

  // ✅ Submit OTP
  const otpHandler = async (e) => {
    e.preventDefault();
    const otpValue =
      mode === "reset" ? formDataForgot.otp : formData.otp;

    if (otpValue.length < 6) {
      toast.error(t("Auth.OTPError"));
      return;
    }

    setLoading(true);
    try {
      if (mode === "reset") {
        // Forgot password flow
        const response = await AuthService.verifyForgotOTP(formDataForgot);
        if (response?.status === "success") {
          toast.success(t("Auth.OTPVerify"));
          localStorage.setItem("reset_token", response?.data?.reset_token);
          onResetPasswordClick();
        } else {
          toast.error(t("Auth.OTPError"));
        }
      } else {
        // Register or Update flow
        const payload = {
          otp: formData.otp,
          ...(formData.email
            ? { type: "email", value: formData.email }
            : { type: "phone", value: formData.phone_number }),
        };

        const response = await AuthService.verifyOTP(payload);
        if (response.status === "success") {
          toast.success(t("Auth.OTPVerify"));
          setOtpStatus(true);
          setOpen(false);

          if (mode === "register") {
            // Registration success
            onRegisterClick();
          }

          if (mode === "update") {
            // Update profile after OTP verification
            try {
              const updatePayload = email
                ? { email: formData?.email }
                : { phone_number: formData?.phone_number };

              const res = await AuthService.changeProfile(updatePayload);

              if (res?.status === "success") {
                updateUser(updatePayload);
                localStorage.removeItem(email ? "Email" : "Phone");
                toast.success(
                  email
                    ? t("Main.ProfileSettings.EmailUpdated")
                    : t("Main.ProfileSettings.PhoneUpdated")
                );
                setOpen(false);
              } else {
                toast.error(
                  email
                    ? t("Main.ProfileSettings.UpdateFailed")
                    : t("Main.ProfileSettings.UpdatePhoneFailed")
                );
              }
            } catch (error) {
              toast.error(
                email
                  ? t("Main.ProfileSettings.UpdateFailed")
                  : t("Main.ProfileSettings.UpdatePhoneFailed")
              );
            }
          }
        } else {
          toast.error(t("Auth.OTPError"));
        }
      }
    } catch (error) {
      toast.error(t("Auth.OTPError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={open}
      onClose={() => setOpen(false)}
      maxWidth="md"
      modalTitle={null}
    >
      <div className="flex flex-col items-center w-full px-6 sm:px-12 py-8 text-center space-y-6 md:space-y-16">
        <button
          onClick={onRegisterClick}
          className="absolute left-4 right-4 top-4 cursor-pointer"
        >
          <Image src="/images/back.svg" alt="back" width={32} height={32} />
        </button>

        <form ref={formRef} onSubmit={otpHandler}>
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-black dark:text-white">
              {mode === "reset"
                ? t("Auth.VerifyForgot")
                : formData.email
                ? t("Auth.VerifyEmail")
                : t("Auth.VerifyPhone")}
            </h2>

            {/* OTP Inputs */}
            <div
              className="flex items-center gap-2.5 justify-center"
              onPaste={handlePaste}
            >
              {[...Array(6)].map((_, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength="1"
                  ref={(el) => (inputs.current[i] = el)}
                  onChange={(e) => handleChange(e, i)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  className="w-12 h-12 font-medium outline-none text-sm text-black dark:text-white text-center border rounded-lg bg-white border-[#d1d1d1] focus:border-green-500"
                />
              ))}
            </div>

            <p className="text-center text-sm text-[#888888] dark:text-white">
              {mode === "reset"
                ? t("Auth.VerifyForgotDesc")
                : formData.email
                ? t("Auth.VerifyEmailDesc")
                : t("Auth.VerifyPhoneDesc")}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center w-full">
            <p className="flex items-center gap-2 text-sm my-4">
              <span>{t("Auth.DidNotGetCode")}</span>
              <a
                href="#"
                onClick={handleResend}
                className={`text-[#8A1538] dark:text-white font-medium hover:underline ${
                  !isResendActive && "pointer-events-none opacity-50"
                }`}
              >
                {isResendActive
                  ? t("Auth.ResendCode")
                  : `${t("Auth.ResendIn")} 0:${
                      timer < 10 ? `0${timer}` : timer
                    }`}
              </a>
            </p>

            <button
              type="submit"
              disabled={
                (mode === "reset"
                  ? formDataForgot.otp.length < 6
                  : formData.otp.length < 6) || loading
              }
              className="w-full h-11 disabled:bg-disabled dark:disabled:bg-dark-input disabled:cursor-not-allowed cursor-pointer bg-[#8A1538] text-white rounded-full py-2.5 font-medium"
            >
              {loading ? <Loader /> : t("Auth.Continue")}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
