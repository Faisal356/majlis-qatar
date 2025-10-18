import { draftLists, postDetails, trendingPosts } from "@/services/PostService";
import { useQuery } from "@tanstack/react-query";

export const useSinglePost = (postId) => {
  return useQuery({
    queryKey: ["postDetails", postId],
    queryFn: () => postDetails(postId),
    staleTime: 10000,
  });
};

export const useTrendingPost = (commId) => {
  return useQuery({
    queryKey: ["trendingPosts", commId],
    queryFn: () => trendingPosts(commId),
    staleTime: 10000,
  });
};

export const useDrfatList = (id) => {
  return useQuery({
    queryKey: ["draftLists"],
    queryFn: draftLists,
    staleTime: 10 * 1000,
    enabled: !!id
  });
};
