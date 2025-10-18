import { jsonConfig } from "@/services/axios-instance";
import { date } from "zod";

// services/CommentService.js
export const createComment = async ({ data, isEdit = false, id = null }) => {
  const res = isEdit
    ? await jsonConfig.commentAPI.put(`comments/update/${id}`, data)
    : await jsonConfig.commentAPI.post("comments/create", data);
  return res.data;
};

export const deleteComment = async (id) => {
  const res = await jsonConfig.commentAPI.delete(`comments/remove/${id}`);
  return res.data;
};

export const getComments = async (id, { pageParam = 1 }, sortBy) => {
  const response = await jsonConfig.commentAPI.get(
    `comments/${id}?page=${pageParam}&limit=10&sortBy=${sortBy}`
  );

  const data = response.data?.data?.comments ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const commentLikeAction = async (id) => {
  const res = await jsonConfig.commentAPI.put(`comments/upvote/${id}`);
  return res.data;
};

export const reportAction = async (data) => {
  const res = await jsonConfig.commentAPI.post(`comments/report/comment`,data);
  return res.data;
};


export const commentDislikeAction = async (id) => {
  const res = await jsonConfig.commentAPI.put(`comments/downvote/${id}`);
  return res.data;
};

export const saveComment = async (id) => {
  const response = await jsonConfig.commentAPI.post(`comments/save/${id}`);
  return response?.data;
};
