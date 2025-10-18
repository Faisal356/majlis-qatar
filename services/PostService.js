import { jsonConfig, multipartConfig } from "@/services/axios-instance";

export const createPost = async (data) => {
  const res = await multipartConfig.postAPI.post("content/create", data);
  return res.data;
};

export const updatePost = async (data, id) => {
  const res = await multipartConfig.postAPI.put(`content/update/${id}`, data);
  return res.data;
};

export const mainCommunities = async ({ pageParam = 1 }, type) => {
  const response = await jsonConfig.communityAPI.get(
    `communities/homepage?page=${pageParam}&limit=10?type=${type}`
  );

  const responseData = response.data;
  const pagination = responseData.data.pagination;

  // const totalPages = Math.ceil(pagination.total / pagination.perPage);

  return {
    items: responseData,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const postDetails = async (id) => {
  const response = await jsonConfig.postAPI.get(`content/${id}`);
  return response?.data;
};

export const trendingPosts = async (id) => {
  const response = await jsonConfig.postAPI.get(`content/trending-posts/${id}`);
  return response?.data;
};

export const draftLists = async () => {
  const response = await jsonConfig.postAPI.get("content/drafts");
  return response?.data;
};

export const resumeDraft = async (id) => {
  const response = await jsonConfig.postAPI.get(`content/edit/${id}`);
  return response?.data;
};

export const deleteDraft = async (id) => {
  const response = await jsonConfig.postAPI.delete(`content/drafts/${id}`);
  return response?.data;
};

export const viewPostCount = async (id) => {
  const response = await jsonConfig.postAPI.get(`content/add-visitors/${id}`);
  return response.data;
};

export const savePost = async (id) => {
  const response = await jsonConfig.postAPI.get(`content/saved/${id}`);
  return response?.data;
};

export const hidePost = async (id) => {
  const response = await jsonConfig.postAPI.post(`content/${id}/hide`);
  return response?.data;
};

export const deletePost = async (id) => {
  const response = await jsonConfig.postAPI.delete(`content/drafts/${id}`);
  return response?.data;
};

export const sharePost = async (data) => {
  const response = await jsonConfig.shareAPI.post(`share`, data);
  return response?.data;
};
