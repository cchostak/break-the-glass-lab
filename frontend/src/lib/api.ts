import axios from "axios";

export type RequestStatus = "pending" | "approved" | "rejected" | "expired";

export type BreakGlassRequest = {
  id: string;
  requester: string;
  cloud_provider: string;
  account_id: string;
  project: string;
  requested_role: string;
  duration_minutes: number;
  reason: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  approver?: string | null;
  decision_comment?: string | null;
  approved_at?: string | null;
  expires_at?: string | null;
};

export type CreateRequestPayload = Omit<
  BreakGlassRequest,
  "id" | "status" | "created_at" | "updated_at" | "approver" | "decision_comment" | "approved_at" | "expires_at"
>;

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
});

export async function getRequests(status?: RequestStatus) {
  const params = status ? { status } : undefined;
  const { data } = await api.get<BreakGlassRequest[]>("/api/requests", { params });
  return data;
}

export async function getRequestById(requestId: string) {
  const { data } = await api.get<BreakGlassRequest>(`/api/requests/${requestId}`);
  return data;
}

export async function createRequest(payload: CreateRequestPayload) {
  const { data } = await api.post<BreakGlassRequest>("/api/requests", payload);
  return data;
}

export async function approveRequest(requestId: string, approver: string, comment?: string) {
  const { data } = await api.post<BreakGlassRequest>(`/api/requests/${requestId}/approve`, {
    approver,
    comment,
  });
  return data;
}

export async function rejectRequest(requestId: string, approver: string, comment?: string) {
  const { data } = await api.post<BreakGlassRequest>(`/api/requests/${requestId}/reject`, {
    approver,
    comment,
  });
  return data;
}
