import { Lab, LabInput } from "../models/lab";

export const API_URL = "https://iaems-lab.vercel.app";

async function call<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Server error ${res.status}`);
  return data as T;
}

export const api = {
  // Labs
  list: () => call<Lab[]>("/api/labs"),
  get: (id: string) => call<Lab>(`/api/labs/${id}`),
  create: (lab: LabInput) =>
    call<Lab>("/api/labs", { method: "POST", body: JSON.stringify(lab) }),
  update: (id: string, lab: LabInput) =>
    call<Lab>(`/api/labs/${id}`, { method: "PUT", body: JSON.stringify(lab) }),
  remove: (id: string) =>
    call<{ deleted: number }>(`/api/labs/${id}`, { method: "DELETE" }),

  // Software Search
  searchSoftware: (q: string) =>
    call<any[]>(`/api/software/search?q=${encodeURIComponent(q)}`),

  // Bookings
  listBookings: () => call<any[]>("/api/bookings"),
  createBooking: (data: any) =>
    call<any>("/api/bookings", { method: "POST", body: JSON.stringify(data) }),

  // Reports
  listReports: () => call<any[]>("/api/reports"),
  createReport: (data: any) =>
    call<any>("/api/reports", { method: "POST", body: JSON.stringify(data) }),
};