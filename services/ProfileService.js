import { jsonConfig } from "@/services/axios-instance";

export const profile = async (data) => {
  const res = await jsonConfig.authAPI.get("users/profile", data);
  return res.data;
};


