import InputField from "@/components/FormControls/InputField";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Loader from "@/components/common/Loader";
import AuthService from "@/services/AuthService";
import { toast } from "react-toastify";
import Modal from "@/components/Modal/Modal";
const ForgotEmail = ({ open, setOpen, onSignInClick, onClickVerify }) => {
  const t = useTranslations();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setIdentifier(e.target.value);
  };


  const forgotHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await AuthService.forgotEmail({ identifier: identifier });
      if (response.status === "success") {
        localStorage.setItem("Identifier", identifier)
        onClickVerify();
        setOpen(false);
        toast?.success(t("Auth.EmailSent"))
      }
    } catch (error) {
      toast?.error(t("Auth.EmailNot"));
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
      <div className="flex flex-col items-center w-full px-6 sm:px-12 py-8 text-center space-y-8">
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-black dark:text-white">
            {t("Auth.ResetYourPassword")}
          </h2>
          <p className="text-[#888888] dark:text-white text-sm text-center">
            {t("Auth.ResetDescription")}
          </p>
        </div>

        <form onSubmit={forgotHandler} className="flex flex-col gap-3 w-full">
          <div className="w-full text-left">
            <InputField
              id="email"
              label={t("Auth.EmailOrUsername")}
              required
              value={identifier}
              onChange={handleChange}
              type="text"
            />
          </div>
          <p className="flex items-center gap-2 text-xs mt-1">
            <a
              href="#"
              className="text-[#115BCA] dark:text-blue-200 font-medium hover:underline"
            >
              {t("Auth.NeedHelp")}
            </a>
          </p>

          <button
            disabled={!identifier || loading}
            className="w-full h-11 mt-6 bg-[#8A1538] disabled:bg-disabled dark:disabled:bg-dark-input disabled:cursor-not-allowed cursor-pointer text-white rounded-full py-2.5 font-medium"
          >
            {loading ? <Loader /> : t("Auth.ResetPassword")}
          </button>
        </form>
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
};
export default ForgotEmail;
