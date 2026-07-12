import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  ClipboardCheck, Plus, CheckCircle2, AlertTriangle, Clock, ChevronRight,
  PackageSearch, HelpCircle, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  DataTable,
  DataTableEmpty,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/DataTable";
import { LoadingState, ErrorState } from "@/components/shared/QueryState";
import { useAuditCycles, useAuditSummary } from "@/features/audits/api";
import { enumLabel } from "@/lib/labels";

const statusConfig: Record<string, { color: string; icon: typeof Clock }> = {
  Active: { color: "bg-amber-500/10 text-amber-700 border-amber-500/20", icon: ClipboardCheck },
  Completed: { color: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20", icon: CheckCircle2 },
  Cancelled: { color: "bg-muted text-muted-foreground border-border", icon: Clock },
};

const workflowSteps = [
  { step: 1, label: "Create Audit Cycle", description: "Define scope and schedule" },
  { step: 2, label: "Assign Auditors", description: "Assign team members" },
  { step: 3, label: "Field Verification", description: "Physical verification" },
  { step: 4, label: "Discrepancy Report", description: "Review findings" },
  { step: 5, label: "Close Cycle", description: "Finalize and archive" },
];

function fmtDate(value: string | null): string {
  return value ? format(new Date(value), "MMM dd, yyyy") : "—";
}

export function AuditManagement() {
  const { data: cycles = [], isLoading, isError, error, refetch } = useAuditCycles();
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const activeCycle = cycles.find((c) => c.status === "ACTIVE") ?? cycles[0];

  useEffect(() => {
    if (!selectedId && activeCycle) setSelectedId(activeCycle.id);
  }, [activeCycle, selectedId]);

  const { data: summary } = useAuditSummary(selectedId);
  const selectedCycle = cycles.find((c) => c.id === selectedId) ?? activeCycle;

  const summaryCards = summary
    ? [
        { label: "Total Items", value: summary.totalItems, icon: PackageSearch, color: "text-primary" },
        { label: "Verified", value: summary.verifiedItems, icon: CheckCircle2, color: "text-emerald-600" },
        { label: "Pending", value: summary.pendingItems, icon: Clock, color: "text-amber-600" },
        { label: "Missing", value: summary.missingItems, icon: HelpCircle, color: "text-red-600" },
        { label: "Damaged", value: summary.damagedItems, icon: Wrench, color: "text-red-600" },
        { label: "Discrepancies", value: summary.discrepancyItems, icon: AlertTriangle, color: "text-red-600" },
      ]
    : [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-container">
      <PageHeader
        title="Audit Management"
        description="Manage audit cycles, assign auditors, and track discrepancies."
        actions={
          <Button className="shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> New Audit Cycle
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading audit cycles…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Audit Workflow</CardTitle>
              <CardDescription>
                {selectedCycle ? (
                  <>Current cycle: <span className="font-medium text-foreground">{selectedCycle.name}</span></>
                ) : (
                  "No audit cycles yet — create one to begin."
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-0 overflow-x-auto pb-2 scrollbar-thin">
                {workflowSteps.map((s, i) => {
                  const isActive = i === 2;
                  const isDone = i < 2;
                  return (
                    <div key={s.step} className="flex items-center min-w-[120px] sm:min-w-[140px] flex-1">
                      <div className="flex flex-col items-center flex-1">
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: i * 0.08 }}
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                            isDone
                              ? "bg-primary border-primary text-primary-foreground"
                              : isActive
                              ? "bg-amber-500 border-amber-500 text-white ring-4 ring-amber-500/20"
                              : "bg-muted border-border text-muted-foreground"
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="h-5 w-5" /> : s.step}
                        </motion.div>
                        <p
                          className={`mt-2 text-xs font-medium text-center ${
                            isActive ? "text-amber-600" : isDone ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          {s.label}
                        </p>
                        <p className="text-[10px] text-center text-muted-foreground hidden sm:block mt-0.5">
                          {s.description}
                        </p>
                      </div>
                      {i < workflowSteps.length - 1 && (
                        <div className={`h-0.5 flex-1 mx-1 mt-[-28px] ${isDone ? "bg-primary" : "bg-border"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {summaryCards.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
              {summaryCards.map((c) => (
                <Card key={c.label} className="border-border/60 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <c.icon className={`h-4 w-4 ${c.color}`} />
                      <span className={`text-2xl font-semibold tabular-nums ${c.color}`}>{c.value}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{c.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <DataTable
            toolbar={
              <div>
                <h3 className="font-semibold text-sm">Audit Cycles</h3>
                <p className="text-xs text-muted-foreground">Select a cycle to view its summary above</p>
              </div>
            }
          >
            <Table className="enterprise-table">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Audit Name</TableHead>
                  <TableHead className="hidden md:table-cell">Description</TableHead>
                  <TableHead className="hidden sm:table-cell">Start Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cycles.map((cycle) => {
                  const status = enumLabel(cycle.status);
                  const cfg = statusConfig[status] ?? statusConfig.Cancelled;
                  return (
                    <TableRow
                      key={cycle.id}
                      className={selectedId === cycle.id ? "bg-primary/5" : ""}
                    >
                      <TableCell className="font-medium">{cycle.name}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground text-sm max-w-[240px] truncate">
                        {cycle.description ?? "—"}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">
                        {fmtDate(cycle.startDate ?? cycle.createdDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cfg.color}>{status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => setSelectedId(cycle.id)}
                        >
                          View <ChevronRight className="ml-1 h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {cycles.length === 0 && (
                  <DataTableEmpty
                    colSpan={5}
                    variant="reports"
                    title="No audit cycles yet"
                    description="Create an audit cycle to begin verifying assets across your organization."
                  />
                )}
              </TableBody>
            </Table>
          </DataTable>
        </>
      )}
    </motion.div>
  );
}
