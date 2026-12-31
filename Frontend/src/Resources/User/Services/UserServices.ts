import type { UserRole } from "@/lib/account";
import {
  UserApiInstance,
  type PaginatedUsers,
  type UpdateUserPayload,
  type UserDetailResponse,
  type UserQuery,
} from "../API/UserApi";

class UserService {
  async getAllUsers(params: UserQuery = {}): Promise<PaginatedUsers> {
    return UserApiInstance.getAllUsers(params);
  }

  async getUserById(id: string): Promise<UserDetailResponse> {
    return UserApiInstance.getUserById(id);
  }

  async updateUser(
    id: string,
    payload: UpdateUserPayload,
  ): Promise<UserDetailResponse> {
    return UserApiInstance.updateUser(id, payload);
  }

  async updateUserRole(
    id: string,
    role: UserRole,
  ): Promise<UserDetailResponse> {
    return UserApiInstance.updateUserRole(id, role);
  }

  async deactivateUser(id: string): Promise<UserDetailResponse> {
    return UserApiInstance.deactivateUser(id);
  }
}

const UserServiceInstance = new UserService();

export { UserService, UserServiceInstance };
