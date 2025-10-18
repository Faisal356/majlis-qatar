import { jsonConfig, multipartConfig } from "@/services/axios-instance";

export const createCommunity = async (data) => {
  const res = await multipartConfig.communityAPI.post("communities", data);
  return res.data;
};

export const deleteCommunity = async (id) => {
  const res = await multipartConfig.communityAPI.delete(`communities/${id}`);
  return res.data;
};

export const joinCommunity = async (id) => {
  const response = await jsonConfig.communityAPI.post(`communities/${id}/join`);
  return response.data;
};

export const approvedCommunity = async (id) => {
  const response = await jsonConfig.communityAPI.patch(`communities/requests/${id}/approve`);
  return response.data;
};

export const leaveCommunity = async (id) => {
  const response = await jsonConfig.communityAPI.delete(`communities/${id}/leave`);
  return response.data;
};

export const NotiRequestCommunity = async (id, request) => {
  const response = await jsonConfig.notiAPI.patch(`notification/${id}/request-status`, { action: request });
  return response.data;
};

export const cancelCommunity = async (id) => {
  const response = await jsonConfig.communityAPI.delete(
    `communities/${id}/request/cancel`
  );
  return response.data;
};

export const cancelPrivateRequest = async (id) => {
  const response = await jsonConfig.communityAPI.delete(
    `communities/request/cancel/by-owner/${id}`
  );
  return response.data;
};

export const viewCountCommunity = async (id) => {
  const response = await jsonConfig.communityAPI.post(
    `communities/${id}/increment-view`
  );
  return response.data;
};

export const globalSearch = async (query) => {
  const response = await multipartConfig.communityAPI.get(
    `communities/search/all?q=${query}&communityLimit&postPage&postLimit&commentPage&commentLimit`
  );

  const data = response.data?.data ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const searchSuggestion = async (query) => {
  const response = await multipartConfig.communityAPI.get(
    `communities/search/suggestion?q=${query}`
  );
  return response?.data;
};

export const getAllCommunities = async () => {
  const response = await jsonConfig.communityAPI.get("communities");
  return response.data;
};

export const getMyRequestCommunities = async ({pageParam=1}) => {
  const response = await jsonConfig.communityAPI.get(`communities/list/my-communities/requests?page=${pageParam}&limit=10`);
  const data = response.data?.data?.communities ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const getFeaturedCommunities = async () => {
  const response = await jsonConfig.communityAPI.get(
    "communities/view-all?page=1&limit=12"
  );
  return response.data;
};

export const viewAllCommunities = async (
  param,
  catId = "",
  { pageParam = 1 }
) => {
  const response = await jsonConfig.communityAPI.get(
    `communities/view-all?view=${param}${catId ? `&categoryId=${catId}` : ""}&page=${pageParam}&limit=10`
  );

  const data = response.data?.data?.data ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const getCommunityById = async (id, { pageParam = 1, sort = "Latest" }) => {
  const response = await jsonConfig.communityAPI.get(
    `communities/${id}?page=${pageParam}&limit=10&sort=${sort.toLowerCase()}`
  );

  const data = response.data?.data;
  const pagination = data?.posts?.pagination;

  return {
    community: pageParam === 1 ? data.community : null, // Only on first page
    posts: data.posts.data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const getRequestedCommunity = async () => {
  const response = await jsonConfig.communityAPI.get(
    `communities/owner/join-requests`
  );

  return response.data;
};

export const getAllCommunitiesPost = async () => {
  const response = await jsonConfig.communityAPI.get(
    "communities/list/all"
  );
  return response.data;
};

export const getAllMyCommunities = async ({pageParam = 1}) => {
  const response = await jsonConfig.communityAPI.get(
    `communities/list/my-communities?page=${pageParam}&limit=10`
  );
  const data = response.data?.data?.communities ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const getAllCommunitiesRelated = async () => {
  const response = await jsonConfig.communityAPI.get(
    "communities/communities/related"
  );
  return response.data;
};

export const getCategoriesWithTopics = async () => {
  const response = await jsonConfig.communityAPI.get("categories");
  return response.data;
};

export const getCommunityUSers = async (id) => {
  const response = await jsonConfig.communityAPI.get(`communities/moderators/list/${id}`);
  return response.data;
};


export const addModeratorToCommunity = async (data,id) => {
  const response = await jsonConfig.communityAPI.post(`communities/${id}/moderators`,data);
  return response.data;
};

export const getCommunityInvitedUsers = async (id) => {
  const response = await jsonConfig.communityAPI.get(`communities/${id}/moderators`);
  return response.data;
};

export const deleteModeratorCommunity = async (id,userId) => {
  const response = await jsonConfig.communityAPI.delete(`communities/${id}/moderators/${userId}`);
  return response.data;
};

