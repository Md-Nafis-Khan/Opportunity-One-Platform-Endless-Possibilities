import axios from "axios";
import type { RawAxiosRequestHeaders } from "axios";
import type { z } from "zod";

import { bearerToken, logout, redirectToLogin } from "@/helpers/authHelper";
import type { iAxios } from "@/interfaces/IAxios";

export const axiosInstance = axios.create({
  baseURL: "/api",
});

export const API_SERVICE = axios.create({
  baseURL:
    process.env.API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://localhost:5001",
});

export async function getAxios<T = unknown>(
  info: iAxios,
  responseSchema?: z.ZodType<T>,
): Promise<T> {
  const { url, params, data, method = "get", skipUnauthorizedRedirect = false } = info;
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;

  const headers: RawAxiosRequestHeaders = {};
  const token = bearerToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!isFormData) {
    headers["Content-Type"] = "application/json;charset=UTF-8";
  }

  try {
    const response = await axiosInstance.request<T>({
      method,
      url,
      data,
      params,
      headers,
    });

    return responseSchema
      ? responseSchema.parse(response.data)
      : response.data;
  } catch (error) {
    if (
      !skipUnauthorizedRedirect &&
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      logout();
      redirectToLogin();
    }
    throw error;
  }
}
