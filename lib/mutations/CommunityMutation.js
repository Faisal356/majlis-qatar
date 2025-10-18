import { createCommunity } from "@/services/CommunityService";
import { useMutation } from "@tanstack/react-query";

export const useCreateCommunity = () => {
  return useMutation({
    mutationFn: createCommunity,
  });
};
