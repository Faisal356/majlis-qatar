import Image from "next/image";
import Modal from "@/components/Modal/Modal";
import InputField from "@/components/FormControls/InputField";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import Loader from "../common/Loader";
import { toast } from "react-toastify";
import AuthService from "@/services/AuthService";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function RegisterModal({
  open,
  setOpen,
  onSignInClick,
  onClickVerify,
  otpStatus,
  setOtpStatus,
}) {
  const t = useTranslations();
  const locale = useLocale();

  const [loading, setLoading] = useState(false);
  const [debounced, setDebounced] = useState("");
  const [available, setAvailable] = useState(null);
  const [checking, setChecking] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [deviceToken, setDeviceToken] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone_number: "",
    type: "email",
    password: "",
    device_token: null,
    platform: "web",
  });

  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");

  /** ✅ Load device token */
  useEffect(() => {
    const token = localStorage.getItem("FCMToken");
    setDeviceToken(token);
  }, []);

  useEffect(() => {
    if (deviceToken) {
      setFormData((prev) => ({ ...prev, device_token: deviceToken }));
    }
  }, [deviceToken]);

  /** ✅ Handle input */
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone_number") {
      let phone = value.replace(/[^\d+]/g, "");
      if (phone && !phone.startsWith("+")) {
        phone = "+" + phone;
      }

      setFormData((prev) => ({ ...prev, [name]: phone }));

      const phoneRegex = /^\+[1-9]\d{7,14}$/;
      if (phone.length > 0 && !phoneRegex.test(phone)) {
        setPhoneError(t("Auth.InvalidPhoneNumFormat"));
      } else {
        setPhoneError("");
      }
      return;
    }

    if (name === "email") {
      setFormData((prev) => ({ ...prev, [name]: value.trimStart() }));

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value.length > 0 && !emailRegex.test(value)) {
        setEmailError(t("Auth.InvalidEmailAddressFormat"));
      } else {
        setEmailError("");
      }
      return;
    }

    if (name === "password") {
      setFormData((prev) => ({ ...prev, [name]: value }));

      // Password validation rules
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (value.length > 0 && !passwordRegex.test(value)) {
        setPasswordError(t("Auth.PasswordContain"));
      } else {
        setPasswordError("");
      }

      // Password strength meter
      if (value.length < 6) {
        setPasswordStrength("weak");
      } else if (value.length >= 6 && /^(?=.*[A-Z])(?=.*\d)/.test(value)) {
        setPasswordStrength("medium");
      } else if (value.length >= 8 && passwordRegex.test(value)) {
        setPasswordStrength("strong");
      } else {
        setPasswordStrength("");
      }
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value.trimStart(),
    }));
  };

  const handleType = (type) => {
    setFormData((prev) => ({
      ...prev,
      type,
      email: type === "email" ? prev.email : "",
      phone_number: type === "phone" ? prev.phone_number : "",
    }));
  };

  /** ✅ Debounce input */
  useEffect(() => {
    const handler = setTimeout(() => {
      if (formData.type === "email") {
        setDebounced(formData.email.trim());
      } else if (formData.type === "phone") {
        setDebounced(formData.phone_number.trim());
      } else {
        setDebounced("");
      }
    }, 600);

    return () => clearTimeout(handler);
  }, [formData.email, formData.phone_number, formData.type]);

  useEffect(() => {
    const checkAvailability = async () => {
      if (!debounced) return;
      if (formData.type === "email" && emailError) return;
      if (formData.type === "phone" && phoneError) return;

      setChecking(true);
      setAvailable(null);
      setShowMessage(false);

      try {
        const response = await AuthService.checkMethod(formData.type, debounced);

        setAvailable(response?.data?.available !== false);
        setShowMessage(true);

        setTimeout(() => setShowMessage(false), 4000);
      } catch (error) {
        toast.error(t("Auth.AvailabilityFailed"));
      } finally {
        setChecking(false);
      }
    };

    checkAvailability();
  }, [debounced, formData.type]);

  /** ✅ Send OTP */
  const sendOtp = async (e) => {
    e.preventDefault();
    if (formData.type === "phone" && phoneError) {
      toast.error(phoneError);
      return;
    }
    if (formData.type === "email" && emailError) {
      toast.error(emailError);
      return;
    }

    setLoading(true);
    try {
      const payload =
        formData.type === "email"
          ? { type: "email", value: formData.email }
          : { type: "phone", value: formData.phone_number };

      const res = await AuthService.sendOTP(payload);
      if (res?.status === "success") {
        onClickVerify();
        if (formData.type === "email") {
          toast.success(t("Auth.SendOTPEmail"));
          localStorage.setItem("Email", formData.email);
        } else {
          toast.success(t("Auth.SendOTPPhone"));
          localStorage.setItem("Phone", formData.phone_number);
        }
      }
    } catch (error) {
      toast.error(t("Auth.OTPFailed"));
    } finally {
      setLoading(false);
    }
  };

  /** ✅ Register */
  const registerHandler = async (e) => {
    e.preventDefault();
    if (passwordError) {
      toast.error(passwordError);
      return;
    }
    setLoading(true);
    const { type, ...payload } = formData;
    try {
      const response = await AuthService.register(payload);
      if (response.status === "success") {
        toast.success(t("Auth.RegisterAccount"));
        setOpen(false);
        if (formData.type === "email") {
          localStorage.removeItem("Email");
        } else {
          localStorage.removeItem("Phone");
        }
      }
    } catch (error) {
      const msg = error?.response?.data?.message;
      if (msg === "Email already in use") {
        toast.error(t("Auth.AccountAlready"));
      } else {
        toast.error(t("Auth.RegisterFailed"));
      }
    } finally {
      setLoading(false);
    }
  };

  /** ✅ Disable Sign Up until valid */
  const isSubmitDisabled =
    loading ||
    (formData.type === "email"
      ? !otpStatus
        ? available !== true || !formData.email || emailError
        : !formData.username || !formData.password || passwordError
      : !otpStatus
      ? phoneError || !formData.phone_number || available !== true
      : !formData.username || !formData.password || passwordError);

  const getButtonText = () => {
    if (otpStatus) return t("Auth.SignUp");
    else return t("Auth.OTPSend");
  };

  /** ✅ Animated status message component */
  const StatusMessage = ({ checking, available, type }) => {
    return (
      <AnimatePresence>
        {checking ? (
          <motion.div
            key="checking"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.4 }}
            className="flex gap-2 mt-1 text-blue-500 text-sm items-center"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>
              {type === "email"
                ? t("Auth.CheckingEmail")
                : t("Auth.CheckingPhone")}
              ...
            </span>
          </motion.div>
        ) : available !== null ? (
          <motion.div
            key={available ? "available" : "taken"}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`flex gap-2 mt-1 text-sm items-center ${
              available ? "text-green-600" : "text-red-600"
            }`}
          >
            {available ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>
                  {type === "email"
                    ? t("Auth.ThisEmailAvailable")
                    : t("Auth.ThisPhoneAvailable")}
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                <span>
                  {type === "email"
                    ? t("Auth.EmailAlreadyRegistered")
                    : t("Auth.PhoneAlreadyRegistered")}
                </span>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    );
  };

  return (
    <Modal
      show={open}
      onClose={() => setOpen(false)}
      maxWidth="md"
      modalTitle={null}
    >
      <div className="flex flex-col items-center w-full px-6 sm:px-12 py-6 text-center space-y-6 relative">
        <h2 className="text-2xl font-bold text-black dark:text-white">
          {t("Auth.SignUp")}
        </h2>

        <form
          onSubmit={otpStatus === false ? sendOtp : registerHandler}
          className="flex items-center flex-col gap-3 w-full"
        >
          {/* Email / Phone toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleType("email")}
              disabled={otpStatus}
              className={`px-3 rounded-full min-w-fit h-8 ${
                formData.type === "email"
                  ? "bg-berry text-white"
                  : "bg-gray-200 dark:bg-gray-600"
              }`}
            >
              {t("Auth.Email")}
            </button>
            <button
              type="button"
              onClick={() => handleType("phone")}
              disabled={otpStatus}
              className={`px-3 rounded-full min-w-fit h-8 ${
                formData.type === "phone"
                  ? "bg-berry text-white"
                  : "bg-gray-200 dark:bg-gray-600"
              }`}
            >
              {t("Main.ProfileSettings.PhoneNumber")}
            </button>
          </div>

          <div className="w-full space-y-4">
            {otpStatus && (
              <InputField
                id="username"
                name="username"
                label={t("Auth.Username")}
                required
                type="text"
                value={formData.username}
                onChange={handleChange}
              />
            )}

            {formData.type === "email" ? (
              <div>
                <InputField
                  id="email"
                  name="email"
                  label={t("Auth.Email")}
                  required
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={otpStatus}
                />
                {!otpStatus && emailError && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="text-red-600 text-xs mt-1"
                  >
                    {emailError}
                  </motion.p>
                )}
                {!otpStatus && formData.email && (
                  <StatusMessage
                    checking={checking}
                    available={available}
                    type="email"
                  />
                )}
              </div>
            ) : (
              <div>
                <InputField
                  id="phone_number"
                  name="phone_number"
                  label={t("Main.ProfileSettings.PhoneNumber")}
                  required
                  type="text"
                  value={formData.phone_number}
                  onChange={handleChange}
                  disabled={otpStatus}
                />
                {!otpStatus && phoneError && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="text-red-600 text-xs mt-1"
                  >
                    {phoneError}
                  </motion.p>
                )}
                {!otpStatus && formData.phone_number && (
                  <StatusMessage
                    checking={checking}
                    available={available}
                    type="phone"
                  />
                )}
              </div>
            )}

            {otpStatus && (
              <div className="relative w-full">
                <InputField
                  id="password"
                  name="password"
                  label={t("Auth.Password")}
                  required
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute rtl:left-3 ltr:right-3 top-3 text-[#6d6d6d]"
                >
                  <Image
                    src={
                      showPassword
                        ? "/images/passShow.svg"
                        : "/images/passHide.svg"
                    }
                    alt={showPassword ? "showPassword" : "hidePassword"}
                    width={17}
                    height={17}
                  />
                </button>
                {passwordError && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="text-red-600 text-xs mt-1 text-left"
                  >
                    {passwordError}
                  </motion.p>
                )}
                {passwordStrength && !passwordError && (
                  <div className="w-full h-1 mt-2 bg-gray-200 rounded-full">
                    <div
                      className={`h-1 rounded-full ${
                        passwordStrength === "weak"
                          ? "bg-red-500 w-1/3"
                          : passwordStrength === "medium"
                          ? "bg-yellow-500 w-2/3"
                          : "bg-green-500 w-full"
                      }`}
                    ></div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full h-11 disabled:bg-disabled dark:disabled:bg-dark-input disabled:cursor-not-allowed cursor-pointer mt-6 bg-[#8A1538] text-white rounded-full py-2.5 font-medium"
          >
            {loading ? <Loader /> : getButtonText()}
          </button>
        </form>

        <p className="text-[#888888] dark:text-gray-200 text-sm text-justify">
          {t("Auth.ByContinuing")}{" "}
          <Link
            href={`/${locale}/majlis-terms-and-conditions`}
            className="text-[#115BCA] dark:text-blue-200"
          >
            {t("Main.Footer.UserAgreement")}
          </Link>{" "}
          {t("Auth.Acknowledge")}{" "}
          <Link
            href={`/${locale}/privacy-policy`}
            className="text-[#115BCA] dark:text-blue-200"
          >
            {t("Auth.PrivacyPolicy")}
          </Link>
          .
        </p>

        {/* Switch to Sign In */}
        <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-50 mt-2">
          <span>{t("Auth.NewToMajlis")}</span>
          <a
            href="#"
            onClick={onSignInClick}
            className="text-[#8A1538] dark:text-red-200 font-medium hover:underline"
          >
            {t("Auth.SingIn")}
          </a>
        </p>
      </div>
    </Modal>
  );
}
