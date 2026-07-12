import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export type MaintenancePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type MaintenanceStatus =
  | "PENDING"
  | "APPROVED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CANCELLED";

export interface MaintenanceRequestResponse {
  id: string;
  assetId: string;
  assetTag: string;
  assetName: string;
  reporterId: string;
  reporterEmail: string;
  description: string;
  reportedDate: string | null;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  resolutionNotes: string | null;
  cost: number;
}

export interface MaintenanceRequestPayload {
  assetId: string;
  reporterId: string;
  description: string;
  priority: MaintenancePriority;
  cost: number;
}

export const maintenanceKeys = { all: ["maintenance"] as const };

export function getMaintenanceRequests(): Promise<MaintenanceRequestResponse[]> {
  return apiFetch<MaintenanceRequestResponse[]>("/maintenance");
}

export function useMaintenanceRequests() {
  return useQuery({ queryKey: maintenanceKeys.all, queryFn: getMaintenanceRequests });
}

export function useCreateMaintenanceRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MaintenanceRequestPayload) =>
      apiFetch<MaintenanceRequestResponse>("/maintenance", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: maintenanceKeys.all }),
  });
}

export function useUpdateMaintenanceStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: MaintenanceStatus; notes?: string }) =>
      apiFetch<MaintenanceRequestResponse>(`/maintenance/${id}/status`, {
        method: "PUT",
        query: { status, notes },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: maintenanceKeys.all }),
  });
}
