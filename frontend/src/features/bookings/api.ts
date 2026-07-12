import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export type BookingStatus = "PENDING_APPROVAL" | "APPROVED" | "CANCELLED" | "REJECTED";

export interface BookingResponse {
  id: string;
  assetId: string;
  assetTag: string;
  assetName: string;
  userId: string;
  userEmail: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
}

export interface BookingRequest {
  assetId: string;
  userId: string;
  startTime: string;
  endTime: string;
}

export const bookingKeys = { all: ["bookings"] as const };

export function getBookings(): Promise<BookingResponse[]> {
  return apiFetch<BookingResponse[]>("/bookings");
}

export function useBookings() {
  return useQuery({ queryKey: bookingKeys.all, queryFn: getBookings });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: BookingRequest) =>
      apiFetch<BookingResponse>("/bookings", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useUpdateBookingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
      apiFetch<BookingResponse>(`/bookings/${id}/status`, {
        method: "PUT",
        query: { status },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}
