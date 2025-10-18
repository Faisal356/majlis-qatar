import { jsonConfig } from "@/services/axios-instance";

export const createShare = async (data) => {
  const res = await jsonConfig.shareAPI.post("share", data);
  return res.data;
};


