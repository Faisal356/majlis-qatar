import { jsonConfig } from "./axios-instance";

export const getNotifications = async ({ pageParam = 1 },type,status) => {
  const response = await jsonConfig.notiAPI.get(
    `notification/user?page=${pageParam}&limit=10&type=${type}&status=${status}`
  );

  const data = response.data?.data?.notifications ?? [];
  const pagination = response.data?.data?.pagination;

  return {
    items: data,
    nextPage:
      pagination?.page < pagination?.totalPages
        ? pagination.page + 1
        : undefined,
  };
};

export const readNotifications = async (id) => {
  const response = await jsonConfig.notiAPI.patch(
    `notification/${id}/read`
  );
  return response.data;
}