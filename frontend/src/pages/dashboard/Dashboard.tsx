import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Package,
  Wrench,
  CalendarCheck,
  CheckCircle2,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { ChartCard } from "@/components/shared/ChartCard";
import { LoadingState, ErrorState } from "@/components/shared/QueryState";
import { useDashboardKPIs, useActivityLogs } from "@/features/reports/api";
import { useBookings } from "@/features/bookings/api";
import { enumLabel } from "@/lib/labels";
import { CHART_COLORS, chartTooltipStyle, chartGridStroke, chartAxisTick } from "@/lib/chart-theme";
import { staggerContainer } from "@/lib/motion";

export function Dashboard() {
  const { data: kpis, isLoading, isError, error, refetch } = useDashboardKPIs();
  const { data: logs = [] } = useActivityLogs();
  const { data: bookings = [] } = useBookings();

  const activeBookings = bookings.filter((b) => b.status === "APPROVED").length;

  const pieData = kpis
    ? [
        { name: "Available", value: kpis.assetsAvailable },
        { name: "Allocated", value: kpis.assetsAllocated },
        { name: "Maintenance", value: kpis.assetsUnderMaintenance },
        { name: "Reserved", value: kpis.assetsReserved },
      ]
    : [];

  const categoryData = kpis
    ? Object.entries(kpis.assetsByCategory).map(([name, assets]) => ({ name, assets }))
    : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="page-container"
    >
      <PageHeader
        title="Dashboard"
        description="Real-time overview of your organization's assets, maintenance, and bookings."
      />

      {isLoading ? (
        <LoadingState label="Loading dashboard…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              title="Available Assets"
              value={kpis?.assetsAvailable ?? 0}
              icon={Package}
              accent="primary"
              subtitle={`of ${kpis?.totalAssets ?? 0} total`}
            />
            <StatCard
              title="Allocated Assets"
              value={kpis?.assetsAllocated ?? 0}
              icon={CheckCircle2}
              accent="success"
              subtitle="currently in use"
            />
            <StatCard
              title="Under Maintenance"
              value={kpis?.assetsUnderMaintenance ?? 0}
              icon={Wrench}
              accent="danger"
              subtitle="Requires attention"
            />
            <StatCard
              title="Active Bookings"
              value={activeBookings}
              icon={CalendarCheck}
              accent="warning"
              subtitle="approved reservations"
            />
          </motion.div>

          <div className="grid gap-4 lg:grid-cols-7">
            <ChartCard
              title="Assets by Category"
              description="Distribution of assets across categories"
              className="lg:col-span-4"
            >
              {categoryData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No category data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={chartAxisTick} />
                    <YAxis axisLine={false} tickLine={false} tick={chartAxisTick} allowDecimals={false} />
                    <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={chartTooltipStyle} />
                    <Bar dataKey="assets" fill={CHART_COLORS[0]} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard
              title="Asset Status"
              description="Current distribution across all assets"
              className="lg:col-span-3"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 -mt-4">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                    <span className="text-muted-foreground">{d.name}</span>
                    <span className="font-semibold">{d.value}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          <ChartCard
            title="Recent Activity"
            description="Latest actions across the system"
            height="h-auto"
          >
            {logs.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No recent activity recorded yet.
              </div>
            ) : (
              <div className="space-y-1">
                {logs.slice(0, 8).map((log, i) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-snug">
                        <span className="text-primary">{enumLabel(log.action)}</span> · {log.details}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {log.userEmail} ·{" "}
                        {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </ChartCard>
        </>
      )}
    </motion.div>
  );
}
