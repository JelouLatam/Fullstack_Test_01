import api from "./api";
import type { User } from "../types";

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: "SUPERADMIN" | "ADMIN" | "USER";
}

export interface PaginatedUsers {
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdateUserRoleData {
  role: "SUPERADMIN" | "ADMIN" | "USER";
}

export const getUsers = async (
  params?: GetUsersParams
): Promise<PaginatedUsers> => {
  const queryParams = new URLSearchParams();

  if (params?.page) {
    queryParams.append("page", params.page.toString());
  }
  if (params?.limit) {
    queryParams.append("limit", params.limit.toString());
  }
  if (params?.search) {
    queryParams.append("search", params.search);
  }
  if (params?.role) {
    queryParams.append("role", params.role);
  }

  const response = await api.get<PaginatedUsers>(
    `/api/users?${queryParams.toString()}`
  );
  return response.data;
};

export const getUser = async (userId: string): Promise<{ user: User }> => {
  const response = await api.get<{ user: User }>(`/api/users/${userId}`);
  return response.data;
};

export const updateUserRole = async (
  userId: string,
  data: UpdateUserRoleData
): Promise<{ message: string; user: User }> => {
  const response = await api.put<{ message: string; user: User }>(
    `/api/users/${userId}/role`,
    data
  );
  return response.data;
};
