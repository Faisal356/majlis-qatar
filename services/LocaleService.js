import { jsonConfig } from "./axios-instance";

export const EnglishLocale = async () => {
  const res = await jsonConfig.authAPI.get(`users/web/localization/en`);
  return res.data;
};

export const ArabicLocale = async (id) => {
  const res = await jsonConfig.authAPI.get(`users/web/localization/ar`);
  return res.data;
};
