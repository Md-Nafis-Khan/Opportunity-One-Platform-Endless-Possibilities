import { getAxios } from "@/config/axios-config";
import type { NestAuthUser } from "@/helpers/authHelper";
import type { UserRole } from "@/lib/account";

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  role?: Extract<UserRole, "JOB_SEEKER" | "EMPLOYER">;
};

export type LoginResponse = {
  message?: string;
  accessToken: string;
  tokenType?: string;
  user: NestAuthUser;
};

export type RegisterResponse = {
  message?: string;
  user: NestAuthUser;
};

export type MeResponse = {
  message?: string;
  user: {
    id: string;
    email: string;
    roles: string[];
  };
};

class AuthApi {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return getAxios<LoginResponse>({
      url: "/auth/login",
      method: "POST",
      data: payload,
      skipUnauthorizedRedirect: true,
    });
  }

  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    return getAxios<RegisterResponse>({
      url: "/auth/register",
      method: "POST",
      data: payload,
      skipUnauthorizedRedirect: true,
    });
  }

  async me(): Promise<MeResponse> {
    return getAxios<MeResponse>({
      url: "/auth/me",
      method: "GET",
    });
  }
}

const AuthApiInstance = new AuthApi();

export { AuthApi, AuthApiInstance };
