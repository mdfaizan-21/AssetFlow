import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "Admin" | "Asset Manager" | "Department Head" | "Employee";

/** Backend role enum -> human-friendly UI label. */
export type BackendRole = "ADMIN" | "ASSET_MANAGER" | "DEPARTMENT_HEAD" | "EMPLOYEE";

const ROLE_LABELS: Record<BackendRole, UserRole> = {
  ADMIN: "Admin",
  ASSET_MANAGER: "Asset Manager",
  DEPARTMENT_HEAD: "Department Head",
  EMPLOYEE: "Employee",
};

export function roleLabel(role: BackendRole | string): UserRole {
  return ROLE_LABELS[role as BackendRole] ?? "Employee";
}

export interface AuthUser {
  /** Parsed from the backend auth token (MOCK_TOKEN_<uuid>); may be empty. */
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

interface AuthState {
  user: AuthUser | null;
  /** HTTP Basic credentials (base64 of "email:password") sent on every API call. */
  basicToken: string | null;
  isAuthenticated: boolean;
  login: (user: AuthUser, basicToken: string) => void;
  logout: () => void;
}

/** Extract the user UUID that the backend embeds in its "MOCK_TOKEN_<uuid>" token. */
export function parseUserId(token: string | undefined | null): string {
  if (!token) return "";
  return token.startsWith("MOCK_TOKEN_") ? token.slice("MOCK_TOKEN_".length) : "";
}

/** Deterministic avatar for a user based on their email. */
export function avatarFor(email: string): string {
  return `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      basicToken: null,
      isAuthenticated: false,
      login: (user, basicToken) => set({ user, basicToken, isAuthenticated: true }),
      logout: () => set({ user: null, basicToken: null, isAuthenticated: false }),
    }),
    {
      name: "assetflow-auth",
    }
  )
);
