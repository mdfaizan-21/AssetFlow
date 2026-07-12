import { useMemo } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState, ErrorState } from "@/components/shared/QueryState";
import { useBookings } from "@/features/bookings/api";
import { useAssets } from "@/features/assets/api";
import { enumLabel, initials, nameFromEmail } from "@/lib/labels";
import { staggerContainer, staggerItem } from "@/lib/motion";

const statusStyles: Record<string, string> = {
  Approved: "bg-primary/10 text-primary border-primary/20",
  "Pending Approval": "bg-blue-500/10 text-blue-700 border-blue-500/20",
  Cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
  Rejected: "bg-red-500/10 text-red-600 border-red-500/20",
};

export function ResourceBooking() {
  const { data: bookings = [], isLoading, isError, error, refetch } = useBookings();
  const { data: assets = [] } = useAssets();

  const assetLocation = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assets) map.set(a.id, a.location);
    return map;
  }, [assets]);

  const activeBookings = bookings
    .filter((b) => b.status === "PENDING_APPROVAL" || b.status === "APPROVED")
    .slice(0, 9);

  const stats = {
    approved: bookings.filter((b) => b.status === "APPROVED").length,
    pending: bookings.filter((b) => b.status === "PENDING_APPROVAL").length,
    cancelled: bookings.filter((b) => b.status === "CANCELLED" || b.status === "REJECTED").length,
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-container">
      <PageHeader
        title="Resource Booking"
        description="Book meeting rooms, vehicles, and shared equipment across your organization."
        actions={
          <Button className="shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> New Booking
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading bookings…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: "Approved", value: stats.approved, color: "text-primary" },
              { label: "Pending", value: stats.pending, color: "text-blue-600" },
              { label: "Cancelled", value: stats.cancelled, color: "text-red-600" },
            ].map((s) => (
              <Card key={s.label} className="border-border/60 shadow-sm">
                <CardContent className="p-4 sm:p-5 text-center">
                  <p className={`text-2xl sm:text-3xl font-semibold tabular-nums ${s.color}`}>{s.value}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {activeBookings.length === 0 ? (
            <EmptyState
              variant="bookings"
              title="No active bookings"
              description="Schedule a meeting room, vehicle, or shared equipment to get started."
              action={
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Create Booking
                </Button>
              }
            />
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {activeBookings.map((booking) => {
                const status = enumLabel(booking.status);
                const location = assetLocation.get(booking.assetId);
                return (
                  <motion.div key={booking.id} variants={staggerItem}>
                    <Card className="group relative overflow-hidden border-border/60 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300">
                      <div
                        className={`absolute top-0 left-0 w-1 h-full ${
                          booking.status === "APPROVED" ? "bg-primary" : "bg-muted-foreground/30"
                        }`}
                      />
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0">
                            <CardTitle className="text-base truncate">{booking.assetName}</CardTitle>
                            <CardDescription className="flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">{location ?? booking.assetTag}</span>
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className={statusStyles[status]}>
                            {status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4 shrink-0 text-foreground/60" />
                            <span>{format(new Date(booking.startTime), "EEE, MMM dd, yyyy")}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 shrink-0 text-foreground/60" />
                            <span>
                              {format(new Date(booking.startTime), "hh:mm a")} –{" "}
                              {format(new Date(booking.endTime), "hh:mm a")}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 pt-3 border-t border-border/60">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-[10px]">
                              {initials(booking.userEmail)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{nameFromEmail(booking.userEmail)}</p>
                            <p className="text-xs text-muted-foreground truncate">{booking.userEmail}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
