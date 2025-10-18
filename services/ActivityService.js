import { jsonConfig } from "@/services/axios-instance";

export const userPostActivity = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/posts?page=${pageParam}&limit=10`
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

export const userCommentActivity = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/comments?page=${pageParam}&limit=10`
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

export const userSavedPostActivity = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/saved-posts?page=${pageParam}&limit=10`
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

export const userSavedCommentActivity = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/saved-comments?page=${pageParam}&limit=10`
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

export const userVotedActivity = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/voted?page=${pageParam}&limit=10`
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

// lib/queries/UserActivityQueries.ts

export const userHistories = async ({ pageParam = 1 }) => {
  const response = await jsonConfig.authAPI.get(
    `users/me/activity/all?page=${pageParam}&limit=10`
  );

  const commentsPagination = response?.data?.data?.commentsPagination;
  const postsPagination = response?.data?.data?.postsPagination;
  const votesPagination = response?.data?.data?.votesPagination;

  const paginationOptions = [
    { type: "comments", ...commentsPagination },
    { type: "posts", ...postsPagination },
    { type: "votes", ...votesPagination },
  ];

  const maxType = paginationOptions.reduce((max, curr) => {
    if ((curr?.totalPages ?? 0) > (max?.totalPages ?? 0)) {
      return curr;
    } else if (
      curr.totalPages === max.totalPages &&
      (curr.total ?? 0) > (max.total ?? 0)
    ) {
      return curr; // tie-breaker
    }
    return max;
  });

  const nextPage =
    maxType.page < maxType.totalPages ? maxType.page + 1 : undefined;

  return {
    comments: response?.data?.data?.comments || [],
    posts: response?.data?.data?.posts || [],
    votes: response?.data?.data?.votes || [],
    nextPage,
  };
};



