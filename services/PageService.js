import { jsonConfig } from "@/services/axios-instance";

export const AboutData = async () => {
  const res = await jsonConfig.pageAPi.get("about-us");
  return res.data;
};

export const PrivacyData = async () => {
  const res = await jsonConfig.pageAPi.get("privacy-policy");
  return res.data;
};

export const TermsData = async () => {
  const res = await jsonConfig.pageAPi.get("terms-and-conditions");
  return res.data;
};

export const TermsCondData = async () => {
  const res = await jsonConfig.pageAPi.get("majlis-terms-and-conditions");
  return res.data;
};

export const AccountDeletion = async () => {
  const res = await jsonConfig.pageAPi.get("majlis-account-deletion-data-retention-policy");
  return res.data;
};

export const majlisSupport = async () => {
  const res = await jsonConfig.pageAPi.get("majlis-support");
  return res.data;
};
