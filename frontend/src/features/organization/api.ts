import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface AssetCategoryResponse {
  id: string;
  name: string;
}

export interface DepartmentResponse {
  id: string;
  name: string;
  status: string;
  departmentHeadId: string | null;
  parentDepartmentId: string | null;
}

export interface DepartmentRequest {
  name: string;
  status: string;
  departmentHeadId?: string;
  parentDepartmentId?: string;
}

export const categoryKeys = { all: ["categories"] as const };
export const departmentKeys = { all: ["departments"] as const };

export function getCategories(): Promise<AssetCategoryResponse[]> {
  return apiFetch<AssetCategoryResponse[]>("/categories");
}

export function useCategories() {
  return useQuery({ queryKey: categoryKeys.all, queryFn: getCategories });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<AssetCategoryResponse>("/categories", { method: "POST", body: { name } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

export function getDepartments(): Promise<DepartmentResponse[]> {
  return apiFetch<DepartmentResponse[]>("/departments");
}

export function useDepartments() {
  return useQuery({ queryKey: departmentKeys.all, queryFn: getDepartments });
}

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: DepartmentRequest) =>
      apiFetch<DepartmentResponse>("/departments", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/departments/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
  });
}
