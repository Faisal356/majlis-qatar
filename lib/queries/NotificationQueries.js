import { getNotifications } from "@/services/NotificationService";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useNotifications = (type,status,id) => {
  return useInfiniteQuery({
    queryKey: ["notifications",type,status],
    queryFn: ({ pageParam = 1 }) => getNotifications({ pageParam },type,status),
    getNextPageParam: (lastPage) => lastPage?.nextPage,
    staleTime: 10000,
    enabled: !!id
  });
};
