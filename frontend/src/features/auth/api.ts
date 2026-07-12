import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { BackendRole } from "@/store/authStore";

export interface AuthResponse {
  name: string;
  email: string;
  role: BackendRole;
  token: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: BackendRole;
  status: "ACTIVE" | "INACTIVE";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}

export function signup(payload: SignupPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/signup", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}

export const userKeys = { all: ["users"] as const };

export function getUsers(): Promise<UserResponse[]> {
  return apiFetch<UserResponse[]>("/auth/users");
}

export function useUsers() {
  return useQuery({ queryKey: userKeys.all, queryFn: getUsers });
}
