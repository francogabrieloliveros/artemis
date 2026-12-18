import { ApiResponse } from "@/types/api-response";
import { isAxiosError } from "axios";

export { cn } from "cn";

export function unwrap<T>(body: ApiResponse<T>): T {
  if (!body.success) throw new Error(String(body.error.message));
  return body.data;
}

export function getErrorMessages(error: unknown): string[] {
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
