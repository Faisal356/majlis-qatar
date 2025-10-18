import { createPost, updatePost } from "@/services/PostService";
import { useMutation } from "@tanstack/react-query";

export const useCreatePost = () => {
  return useMutation({
    mutationFn: createPost,
  });
};

export const useUpdatePost = () => {
  return useMutation({
    mutationFn: ({ data, id }) => updatePost(data, id),
  });
};
