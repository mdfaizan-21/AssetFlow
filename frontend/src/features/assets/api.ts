import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export type AssetStatus =
  | "AVAILABLE"
  | "ALLOCATED"
  | "RESERVED"
  | "UNDER_MAINTENANCE"
  | "LOST"
  | "RETIRED"
  | "DISPOSED";

export interface AssetResponse {
  id: string;
  tag: string;
  name: string;
  serialNumber: string;
  categoryId: string;
  categoryName: string;
  acquisitionDate: string | null;
  cost: number;
  condition: string;
  location: string;
  bookable: boolean;
  status: AssetStatus;
}

export interface AssetRequest {
  name: string;
  serialNumber: string;
  categoryId: string;
  acquisitionDate?: string;
  cost: number;
  condition: string;
  location: string;
  isBookable: boolean;
}

export const assetKeys = {
  all: ["assets"] as const,
  detail: (id: string) => ["assets", id] as const,
};

export function getAssets(): Promise<AssetResponse[]> {
  return apiFetch<AssetResponse[]>("/assets");
}

export function useAssets() {
  return useQuery({ queryKey: assetKeys.all, queryFn: getAssets });
}

export function useCreateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AssetRequest) =>
      apiFetch<AssetResponse>("/assets", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: assetKeys.all }),
  });
}

export function useDeleteAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/assets/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: assetKeys.all }),
  });
}
