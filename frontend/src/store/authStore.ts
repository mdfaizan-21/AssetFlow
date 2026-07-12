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
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

interface AuthState {
  user: AuthUser | null;
  /** JWT bearer token sent as `Authorization: Bearer <token>` on every API call. */
  token: string | null;
  isAuthenticated: boolean;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
}

/** Deterministic avatar for a user based on their email. */
export function avatarFor(email: string): string {
  return `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: "assetflow-auth",
    }
  )
);
