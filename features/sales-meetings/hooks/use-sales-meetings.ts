// features/sales-meetings/hooks/use-sales-meetings.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { DataTableQueryParams } from "@/features/data-table/types";
import type { SalesMeetingQueryParams } from "../types";
import { salesMeetingService } from "../services/sales-meeting.service";

export const SALES_MEETING_QUERY_KEYS = ["sales-meetings"] as const;
export const SALES_MEETING_STATS_KEY = ["sales-meetings", "stats"] as const;

export function useSalesMeetings(params?: DataTableQueryParams) {
  return useQuery({
    queryKey: [...SALES_MEETING_QUERY_KEYS, "list", params],
    queryFn: () => salesMeetingService.getList(params),
    placeholderData: keepPreviousData,
  });
}

/** Meetings assigned to the acting expert (GET /admin/sales-meetings/my). */
export function useMySalesMeetings(params?: SalesMeetingQueryParams) {
  return useQuery({
    queryKey: [...SALES_MEETING_QUERY_KEYS, "my", params],
    queryFn: () => salesMeetingService.getMy(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalesMeetingStats(enabled = true) {
  return useQuery({
    queryKey: SALES_MEETING_STATS_KEY,
    queryFn: salesMeetingService.getStats,
    enabled,
  });
}

export function useSalesMeetingMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: SALES_MEETING_QUERY_KEYS });
    queryClient.invalidateQueries({ queryKey: SALES_MEETING_STATS_KEY });
  };

  const fetchBrief = useMutation({
    mutationFn: () => salesMeetingService.getRequestBrief(),
  });

  const request = useMutation({
    mutationFn: (leadId?: number) => salesMeetingService.request(leadId),
    onSuccess: invalidate,
  });

  const take = useMutation({
    mutationFn: (id: number) => salesMeetingService.take(id),
    onSuccess: invalidate,
  });

  const assign = useMutation({
    mutationFn: ({
      id,
      assignedAdminId,
    }: {
      id: number;
      assignedAdminId: number;
    }) => salesMeetingService.assign(id, assignedAdminId),
    onSuccess: invalidate,
  });

  // sady: ثبت حضور یافت و فعال‌سازی تایمر SLA
  const attend = useMutation({
    mutationFn: (id: number) => salesMeetingService.attend(id),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });

  const noShow = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: {
        who?: "customer" | "expert";
        reason?: string;
        notes?: string;
      };
    }) => salesMeetingService.noShow(id, payload),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["crm"] });
    },
  });

  return {
    fetchRequestBrief: fetchBrief,
    requestMeeting: request,
    takeMeeting: take,
    assignMeeting: assign,
    attendMeeting: attend,
    noShowMeeting: noShow,
  };
}
