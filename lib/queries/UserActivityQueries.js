import { userCommentActivity, userHistories, userPostActivity, userSavedActivity, userSavedCommentActivity, userSavedPostActivity, userVotedActivity } from "@/services/ActivityService";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useActivityPosts = () => {
    return useInfiniteQuery({
    queryKey: ["user-posts"],
    queryFn: ({ pageParam = 1 }) => userPostActivity({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

export const useActivityComments = () => {
    return useInfiniteQuery({
    queryKey: ["user-comments"],
    queryFn: ({ pageParam = 1 }) => userCommentActivity({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

export const useActivityPostSaved = () => {
    return useInfiniteQuery({
    queryKey: ["user-saved-posts"],
    queryFn: ({ pageParam = 1 }) => userSavedPostActivity({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

export const useActivitySavedComments = () => {
    return useInfiniteQuery({
    queryKey: ["user-saved-comments"],
    queryFn: ({ pageParam = 1 }) => userSavedCommentActivity({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

export const useActivityVoted = () => {
    return useInfiniteQuery({
    queryKey: ["user-voted"],
    queryFn: ({ pageParam = 1 }) => userVotedActivity({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

export const useHistories = () => {
    return useInfiniteQuery({
    queryKey: ["user-histories"],
    queryFn: ({ pageParam = 1 }) => userHistories({  pageParam }),
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 10000,
  });
};

