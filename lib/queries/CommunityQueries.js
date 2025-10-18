import {
  getAllCommunities,
  getAllCommunitiesPost,
  getAllCommunitiesRelated,
  getAllMyCommunities,
  getCategoriesWithTopics,
  getCommunityById,
  getFeaturedCommunities,
  getMyCommunities,
  getMyRequestCommunities,
  getRequestedCommunity,
  globalSearch,
  viewAllCommunities,
} from "@/services/CommunityService";
import { mainCommunities } from "@/services/PostService";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

export const useFeaturedCommunities = () => {
  return useQuery({
    queryKey: ["featuredCommunities"],
    queryFn: getFeaturedCommunities,
    staleTime: 10000,
  });
};

export const useMainCommunities = (type="") => {
  return useInfiniteQuery({
    queryKey: ["MainCommunities"],
    queryFn: ({ pageParam = 1 }) => mainCommunities({ pageParam },type),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 10000,
  });
};

// lib/queries/CommunityQueries.js

export const useGlobalSearch = (query) => {
  return useInfiniteQuery({
    queryKey: ["GlobalSearch", query],
    queryFn: ({ pageParam = 1 }) => globalSearch(query, { pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    enabled: !!query, // avoid running if query is empty
    staleTime: 10000,
  });
};

export const useTrendingCommunities = () => {
  return useQuery({
    queryKey: ["exploreCommunities"],
    queryFn: getAllCommunities,
    staleTime: 10000,
  });
};

export const useViewAllCommunities = (param, catId = "") => {
  return useInfiniteQuery({
    queryKey: ["viewCommunities", param, catId],
    queryFn: ({ pageParam = 1 }) =>
      viewAllCommunities(param, catId, { pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 10 * 1000,
    enabled: (!!param || !!catId)
  });
};

export const useCtaegoriesWithTopics = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategoriesWithTopics,
    staleTime: 10000,
  });
};

export const useSingleCommunity = (id,sort) => {
  return useInfiniteQuery({
    queryKey: ["communityById", id,sort],
    queryFn: ({ pageParam = 1 }) => getCommunityById(id, { pageParam,sort }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 10 * 1000,
  });
};

export const useRequestedCommunity = (id) => {
  return useQuery({
    queryKey: ["requestedCommunity", id],
    queryFn: getRequestedCommunity,
    staleTime: 10 * 1000,
    enabled: !!id
  });
};

export const useRelatedCommunitiesPost = () => {
  return useQuery({
    queryKey: ["getAllCommunitiesPost"],
    queryFn: getAllCommunitiesPost,
    staleTime: 10 * 1000,
  });
};

export const useMyRequestCommunities = (id) => {
  return useInfiniteQuery({
    queryKey: ["getMyRequestCommunities"],
    queryFn: ({ pageParam = 1 }) => getMyRequestCommunities({ pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 10 * 1000,
    enabled: !!id
  });
};

export const useAllMyCommunities = (id) => {
  return useInfiniteQuery({
    queryKey: ["getAllCommunities"],
    queryFn: ({ pageParam = 1 }) => getAllMyCommunities({ pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 10 * 1000,
    enabled: !!id
  });
};

export const useRelatedCommunities = () => {
  return useQuery({
    queryKey: ["getAllCommunitiesRelated"],
    queryFn: getAllCommunitiesRelated,
    staleTime: 10 * 1000,
  });
};
