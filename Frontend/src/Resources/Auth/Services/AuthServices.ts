import {
  getStoredUser,
  login as saveLogin,
  logout as clearLogin,
  readStoredSession,
  type StoredSession,
} from "@/helpers/authHelper";
import type { SessionUser } from "@/lib/account";
import {
  AuthApiInstance,
  type LoginPayload,
  type RegisterPayload,
} from "../API/AuthApi";

class AuthService {
  async login(payload: LoginPayload): Promise<SessionUser | null> {
    const response = await AuthApiInstance.login(payload);
    const session = saveLogin({
      accessToken: response.accessToken,
      user: response.user,
    });

    if (!session) {
      throw new Error("Received an expired authentication token.");
    }

    return getStoredUser();
  }

  async register(payload: RegisterPayload): Promise<SessionUser | null> {
    await AuthApiInstance.register(payload);
    return this.login({
      email: payload.email,
      password: payload.password,
    });
  }

  async me() {
    return AuthApiInstance.me();
  }

  getSession(): StoredSession | null {
    return readStoredSession();
  }

  logout(): void {
    clearLogin();
  }
}

const AuthServiceInstance = new AuthService();

export { AuthService, AuthServiceInstance };
