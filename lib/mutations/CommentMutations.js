// lib/mutations/CommentMutation.js
import { useMutation } from "@tanstack/react-query";
import { createComment } from "@/services/CommentService";

export const useCreateComment = () => {
  return useMutation({
    mutationFn: createComment,
  });
};
