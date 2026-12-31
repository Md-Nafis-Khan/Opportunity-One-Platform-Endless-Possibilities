import { getAxios } from "@/config/axios-config";
import type { UserRole } from "@/lib/account";

export type UserItem = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type UserQuery = {
  page?: number;
  limit?: number;
};

export type PaginatedUsers = {
  message?: string;
  data: UserItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type UserDetailResponse = {
  message?: string;
  user: UserItem;
};

export type UpdateUserPayload = {
  fullName?: string;
  email?: string;
};

class UserApi {
  async getAllUsers(params: UserQuery = {}): Promise<PaginatedUsers> {
    return getAxios<PaginatedUsers>({
      url: "/users",
      params,
      method: "GET",
    });
  }

  async getUserById(id: string): Promise<UserDetailResponse> {
    return getAxios<UserDetailResponse>({
      url: `/users/${id}`,
      method: "GET",
    });
  }

  async updateUser(
    id: string,
    payload: UpdateUserPayload,
  ): Promise<UserDetailResponse> {
    return getAxios<UserDetailResponse>({
      url: `/users/${id}`,
      data: payload,
      method: "PATCH",
    });
  }

  async updateUserRole(
    id: string,
    role: UserRole,
  ): Promise<UserDetailResponse> {
    return getAxios<UserDetailResponse>({
      url: `/users/${id}/role`,
      data: { role },
      method: "PATCH",
    });
  }

  async deactivateUser(id: string): Promise<UserDetailResponse> {
    return getAxios<UserDetailResponse>({
      url: `/users/${id}`,
      method: "DELETE",
    });
  }
}

const UserApiInstance = new UserApi();

export { UserApi, UserApiInstance };
