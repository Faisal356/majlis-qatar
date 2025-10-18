"use client";
import SettingItem from "@/components/common/SettingItem";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { useTranslations } from "next-intl";
import useAuthStore from "@/store/useAuthStore";
import { useState, useEffect } from "react";
import PhoneNumber from "@/components/Settings/PhoneNumber";
import ChangePassword from "@/components/Settings/ChangePassword";
import Gender from "@/components/Settings/Gender";
import Age from "@/components/Settings/Age";
import ChangeEmail from "@/components/Settings/ChangeEmail";
import { profile } from "@/services/ProfileService";
import Location from "@/components/Settings/location";
import Verifications from "@/components/Auth/Verifications";
import Account from "@/components/Settings/Account";

const Settings = () => {
  const t = useTranslations();
  const { data: profileData, setUser } = useAuthStore();
  const [verification, setVerification] = useState(false);

  const [phoneNumberModal, setPhoneNumberModal] = useState(false);
  const [changePasswordModal, setChangePasswordModal] = useState(false);
  const [genderModal, setGenderModal] = useState(false);
  const [ageModal, setAgeModal] = useState(false);
  const [locationModal, setLocationModal] = useState(false);
  const [emailModal, setEmailModal] = useState(false);
  const [accountModal, setAccoutModal] = useState(false);

  const getProfileData = async () => {
    try {
      const res = await profile();
      if (res?.data) {
        setUser(res.data);
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (!profileData) {
      getProfileData();
    }
  }, []);

  // Tooltip wrapper for not logged-in users
  const withTooltip = (children) => (
    <div className="relative group cursor-not-allowed">
      {children}
      <div className="absolute -top-10 left-0 bg-berry text-white text-xs px-3 py-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition w-max">
        {t("Main.LoginToUpdateAccount")}
      </div>
    </div>
  );

  const isLoggedIn = !!profileData?.email;

  return (
    <div className="w-full mt-4 py-2">
      <div className="max-w-screen-lg ltr:md:pl-6 rtl:md-pr-6 ltr:md:pr-6 rtl:md-pl-6 lg:mx-auto">
        <div className="flex flex-col w-full space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-black dark:text-white mb-4">
              {t("Main.ProfileSettings.Settings")}
            </h2>

            <h2 className="text-xl mt-12 font-semibold text-black dark:text-white mb-4">
              {t("Main.ProfileSettings.General")}
            </h2>
            <div className="flex flex-col gap-4">
              {/* Email */}
              {isLoggedIn ? (
                <div onClick={() => setEmailModal(true)}>
                  <SettingItem
                    label={t("Main.General.EmailAddress")}
                    value={profileData?.email}
                  />
                </div>
              ) : (
                withTooltip(
                  <SettingItem
                    label={t("Main.General.EmailAddress")}
                    value={t("Main.ProfileSettings.AddEmail")}
                  />
                )
              )}

              {/* Phone */}
              {isLoggedIn ? (
                <div onClick={() => setPhoneNumberModal(true)}>
                  <SettingItem
                    label={t("Main.ProfileSettings.PhoneNumber")}
                    value={
                      profileData?.phone_number ||
                      t("Main.ProfileSettings.AddPhone")
                    }
                  />
                </div>
              ) : (
                withTooltip(
                  <SettingItem
                    label={t("Main.ProfileSettings.PhoneNumber")}
                    value={t("Main.ProfileSettings.AddPhone")}
                  />
                )
              )}

              {/* Password */}
              {isLoggedIn ? (
                <div onClick={() => setChangePasswordModal(true)}>
                  <SettingItem label={t("Main.General.Password")} />
                </div>
              ) : (
                withTooltip(<SettingItem label={t("Main.General.Password")} />)
              )}

              {/* Gender */}
              {isLoggedIn ? (
                <div onClick={() => setGenderModal(true)}>
                  <SettingItem
                    label={t("Main.General.Gender")}
                    value={profileData?.gender}
                  />
                </div>
              ) : (
                withTooltip(
                  <SettingItem
                    label={t("Main.General.Gender")}
                    value={t("Main.ProfileSettings.AddGender")}
                  />
                )
              )}

              {/* Age */}
              {isLoggedIn ? (
                <div onClick={() => setAgeModal(true)}>
                  <SettingItem
                    label={t("Main.ProfileSettings.Age")}
                    value={profileData?.age}
                  />
                </div>
              ) : (
                withTooltip(
                  <SettingItem
                    label={t("Main.ProfileSettings.Age")}
                    value={t("Main.ProfileSettings.AddAge")}
                  />
                )
              )}

              {/* Location */}
              {isLoggedIn ? (
                <div onClick={() => setLocationModal(true)}>
                  <SettingItem
                    label={t("Main.ProfileSettings.Location")}
                    value={profileData?.location}
                  />
                </div>
              ) : (
                withTooltip(
                  <SettingItem
                    label={t("Main.ProfileSettings.Location")}
                    value={t("Main.ProfileSettings.AddLocation")}
                  />
                )
              )}
            </div>
          </div>

          {/* Delete / Restore Account */}
          <div>
            <h2 className="text-base font-semibold text-black dark:text-white mb-4">
              {t("Main.General.DeleteAccount")}
            </h2>
            {isLoggedIn ? (
              <div onClick={() => setAccoutModal(true)}>
                <SettingItem
                  label={t("Main.ProfileSettings.AccountStatus")}
                  value={
                    profileData?.canRestore === false
                      ? "Account Active – Tap to Delete"
                      : "Account Disabled – Restore Available"
                  }
                />
                {/* Status message */}
                <div
                  className={`mt-2 text-white text-xs px-3 py-2 rounded shadow w-fit ${
                    profileData?.canRestore === false
                      ? "bg-berry"
                      : "bg-green-600"
                  }`}
                >
                  {profileData?.canRestore === false
                    ? t("Main.ProfileSettings.AccountActive")
                    : t("Main.ProfileSettings.AccountDisable")}
                </div>
              </div>
            ) : (
              withTooltip(
                <SettingItem label={t("Main.ProfileSettings.AccountStatus")} />
              )
            )}
          </div>

          {/* Subscription */}
          <div>
            <h2 className="text-base font-semibold text-black dark:text-white mb-4">
              {t("Main.ProfileSettings.Subscription")}
            </h2>
            <Link href="#">
              <SettingItem label={t("Main.ProfileSettings.Premium")} />
            </Link>
          </div>

          <Footer />
        </div>
      </div>

      {/* Modals */}
      {phoneNumberModal && (
        <PhoneNumber
          show={phoneNumberModal}
          onClose={() => setPhoneNumberModal(false)}
          setVerification={setVerification}
        />
      )}
      {changePasswordModal && (
        <ChangePassword
          show={changePasswordModal}
          onClose={() => setChangePasswordModal(false)}
        />
      )}
      {genderModal && (
        <Gender show={genderModal} onClose={() => setGenderModal(false)} />
      )}
      {ageModal && <Age show={ageModal} onClose={() => setAgeModal(false)} />}
      {locationModal && (
        <Location
          show={locationModal}
          onClose={() => setLocationModal(false)}
        />
      )}
      {emailModal && (
        <ChangeEmail
          show={emailModal}
          onClose={() => setEmailModal(false)}
          setVerification={setVerification}
        />
      )}
      {accountModal && (
        <Account show={accountModal} onClose={() => setAccoutModal(false)} />
      )}
      <Verifications
        open={verification}
        setOpen={setVerification}
        mode="update"
      />
    </div>
  );
};

export default Settings;
