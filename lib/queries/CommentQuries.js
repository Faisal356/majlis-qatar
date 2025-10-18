import { useInfiniteQuery } from "@tanstack/react-query";
import { getComments } from "@/services/CommentService";

export const useFetchComments = (id, sortBy) => {
  return useInfiniteQuery({
    queryKey: ["comments", id, sortBy],
    queryFn: ({ pageParam = 1 }) => getComments(id, { pageParam }, sortBy),
    getNextPageParam: (lastPage) => lastPage?.nextPage,
    staleTime: 10000,
  });
};
