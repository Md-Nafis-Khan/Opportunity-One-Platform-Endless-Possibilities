import axios from "axios";

export function getApiErrorStatus(error: unknown): number {
  return axios.isAxiosError(error) ? (error.response?.status ?? 0) : 0;
}

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "";

  const data = error.response?.data as
    | { message?: unknown; error?: unknown }
    | undefined;

  const raw = data?.message ?? data?.error;
  if (Array.isArray(raw)) {
    return raw.filter((item) => typeof item === "string").join(" ");
  }
  return typeof raw === "string" ? raw : "";
}
