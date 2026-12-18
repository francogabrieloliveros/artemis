import axios, { isAxiosError } from "axios";
import type { ApiResponse } from "@/types/api-response";
import type { User } from "@/types/user";
import type { LoginDto } from "@/types/auth/login.dto";
import type { SignUpDto } from "@/types/auth/signup.dto";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const api = axios.create({
  baseURL,
  withCredentials: true,
});

function unwrap<T>(body: ApiResponse<T>): T {
  if (!body.success) throw new Error(String(body.error.message));
  return body.data;
}

export async function login(dto: LoginDto): Promise<User> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/login", dto);
  return unwrap(res.data).user;
}

export async function signUp(dto: SignUpDto): Promise<User> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/sign-up", dto);
  return unwrap(res.data).user;
}

export async function getMe(): Promise<User | null> {
  try {
    const res = await api.get<ApiResponse<User>>("/auth/me");
    return unwrap(res.data);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return;
    throw error;
  }
}

export function googleLoginUrl(redirectTo?: string): string {
  const url = new URL("/auth/oidc/google/login", baseURL);
  if (redirectTo) url.searchParams.set("redirectTo", redirectTo);
  return url.toString();
}

export function getErrorMessages(error: unknown): string[] {
  console.log(error);
  if (isAxiosError(error)) {
    if (!error.response) {
      return ["Can't reach the server. Check your connection and try again."];
    }
    const body = error.response.data as
      Partial<ApiResponse<unknown>> | undefined;
    const message = body?.error?.message;
    if (message) return Array.isArray(message) ? message : [message];
  }
  return ["Something went wrong. Please try again."];
}
