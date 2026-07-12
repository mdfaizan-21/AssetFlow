import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export type AuditCycleStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";

export interface AuditCycleResponse {
  id: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  createdDate: string | null;
  status: AuditCycleStatus;
}

export interface AuditSummaryResponse {
  auditCycleId: string;
  name: string;
  status: AuditCycleStatus;
  totalItems: number;
  pendingItems: number;
  verifiedItems: number;
  missingItems: number;
  damagedItems: number;
  discrepancyItems: number;
}

export interface AuditCyclePayload {
  name: string;
  description?: string;
}

export const auditKeys = {
  cycles: ["audit-cycles"] as const,
  summary: (id: string) => ["audit-summary", id] as const,
};

export function getAuditCycles(): Promise<AuditCycleResponse[]> {
  return apiFetch<AuditCycleResponse[]>("/audits/cycles");
}

export function useAuditCycles() {
  return useQuery({ queryKey: auditKeys.cycles, queryFn: getAuditCycles });
}

export function useAuditSummary(cycleId: string | undefined) {
  return useQuery({
    queryKey: auditKeys.summary(cycleId ?? ""),
    queryFn: () => apiFetch<AuditSummaryResponse>(`/audits/cycles/${cycleId}/summary`),
    enabled: Boolean(cycleId),
  });
}

export function useCreateAuditCycle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AuditCyclePayload) =>
      apiFetch<AuditCycleResponse>("/audits/cycles", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: auditKeys.cycles }),
  });
}
