import { jsonConfig } from "@/services/axios-instance";

export const likeAction = async (data) => {
  const res = await jsonConfig.likeAPI.post("like", data);
  return res.data;
};

export const dislikeAction = async (data) => {
  const res = await jsonConfig.likeAPI.delete("like", {data:data});
  return res.data;
};

export const likeCounts = async (targetType,targetId) => {
  const res = await jsonConfig.likeAPI.get(`like/count?targetType=${targetType}&targetId=${targetId}`);
  return res.data;
};

export const checkLiked = async (targetType,targetId) => {
  const res = await jsonConfig.likeAPI.get(`like/check?targetType=${targetType}&targetId=${targetId}`);
  return res.data;
};

export const getUsersLiked = async (targetType,targetId) => {
  const res = await jsonConfig.likeAPI.get(`users?targetType=${targetType}&targetId=${targetId}`);
  return res.data;
};

