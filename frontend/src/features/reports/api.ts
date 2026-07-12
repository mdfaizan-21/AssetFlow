import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface DashboardKPIResponse {
  totalAssets: number;
  assetsAvailable: number;
  assetsAllocated: number;
  assetsReserved: number;
  assetsUnderMaintenance: number;
  totalAssetCost: number;
  assetsByCategory: Record<string, number>;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  details: string;
}

export const reportKeys = {
  kpis: ["report-kpis"] as const,
  logs: ["report-logs"] as const,
};

export function useDashboardKPIs() {
  return useQuery({
    queryKey: reportKeys.kpis,
    queryFn: () => apiFetch<DashboardKPIResponse>("/reports/kpis"),
  });
}

export function useActivityLogs() {
  return useQuery({
    queryKey: reportKeys.logs,
    queryFn: () => apiFetch<ActivityLog[]>("/reports/logs"),
  });
}
