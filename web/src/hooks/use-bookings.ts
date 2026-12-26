"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http, type HttpError } from "@/lib/http";
import type { Booking, NewBooking, Resource } from "@/lib/types";

const BOOKINGS = ["bookings", "mine"];
const RESOURCES = ["resources", "all"];

export const useBookings = () =>
  useQuery<Booking[], HttpError>({
    queryKey: BOOKINGS,
    queryFn: async () => (await http<{ data: Booking[] }>("/api/bookings")).data,
    refetchInterval: 20_000, // picks up staff approvals while the page is open
  });

export const useResources = () =>
  useQuery<Resource[], HttpError>({
    queryKey: RESOURCES,
    queryFn: async () => (await http<{ data: Resource[] }>("/api/resources?limit=50")).data,
  });

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation<{ data: Booking }, HttpError, NewBooking, { before?: Booking[]; tempId: number }>({
    mutationFn: (body) => http("/api/bookings", { method: "POST", body: JSON.stringify(body) }),

    // Show the loan straight away, and remember the list as it was.
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: BOOKINGS });
      const before = qc.getQueryData<Booking[]>(BOOKINGS);
      const resource = qc.getQueryData<Resource[]>(RESOURCES)?.find((r) => r.id === input.resourceId);
      const tempId = -Date.now();
      const draft: Booking = {
        ...input,
        id: tempId,
        resourceName: resource?.name ?? "Equipment",
        resourceKind: resource?.kind ?? "box",
        status: "pending",
        createdAt: new Date().toISOString(),
        returnedAt: null,
        student: { id: 0, username: "", name: "" },
        sending: true,
      };
      qc.setQueryData<Booking[]>(BOOKINGS, (list = []) => [draft, ...list]);
      return { before, tempId };
    },

    // The API said no: put the list back.
    onError: (_err, _input, ctx) => qc.setQueryData(BOOKINGS, ctx?.before),

    onSuccess: ({ data }, _input, ctx) =>
      qc.setQueryData<Booking[]>(BOOKINGS, (list = []) => list.map((b) => (b.id === ctx.tempId ? data : b))),

    // Either way, end with what the server has.
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: BOOKINGS });
      void qc.invalidateQueries({ queryKey: RESOURCES });
    },
  });
}
