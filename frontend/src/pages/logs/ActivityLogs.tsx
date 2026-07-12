import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Search, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  DataTable,
  DataTablePagination,
  DataTableEmpty,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/DataTable";
import { LoadingState, ErrorState } from "@/components/shared/QueryState";
import { useActivityLogs } from "@/features/reports/api";
import { enumLabel } from "@/lib/labels";

const PAGE_SIZE = 15;

const actionColors: Record<string, string> = {
  Create: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  Update: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  Delete: "bg-red-500/10 text-red-700 border-red-500/20",
  Allocate: "bg-primary/10 text-primary border-primary/20",
  Approve: "bg-amber-500/10 text-amber-700 border-amber-500/20",
};

export function ActivityLogs() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data: logs = [], isLoading, isError, error, refetch } = useActivityLogs();

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return logs.filter(
      (l) =>
        l.action.toLowerCase().includes(term) ||
        l.details.toLowerCase().includes(term) ||
        l.userEmail.toLowerCase().includes(term)
    );
  }, [logs, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-container">
      <PageHeader
        title="Activity Logs"
        description="A chronological audit trail of every action performed across AssetFlow."
      />

      <DataTable
        toolbar={
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by action, user, or details..."
              className="pl-9 h-9 bg-background"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        }
        footer={
          !isLoading && !isError && filtered.length > 0 && (
            <DataTablePagination
              page={page}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          )
        }
      >
        {isLoading ? (
          <LoadingState label="Loading activity…" />
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <Table className="enterprise-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Action</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="hidden md:table-cell">User</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((log) => {
                const action = enumLabel(log.action);
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={actionColors[action] ?? "bg-muted text-muted-foreground"}
                      >
                        {action}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[360px] truncate">{log.details}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                      {log.userEmail}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm tabular-nums">
                      {format(new Date(log.timestamp), "MMM dd, yyyy · hh:mm a")}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <DataTableEmpty
                  colSpan={4}
                  variant={search ? "search" : "reports"}
                  title={search ? "No matching activity" : "No activity yet"}
                  description={
                    search
                      ? "Try a different search term."
                      : "System actions will be recorded here as they happen."
                  }
                  action={undefined}
                />
              )}
            </TableBody>
          </Table>
        )}
      </DataTable>

      {!isLoading && !isError && logs.length === 0 && (
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Activity className="h-3.5 w-3.5" /> Activity logs are generated by backend operations.
        </div>
      )}
    </motion.div>
  );
}
