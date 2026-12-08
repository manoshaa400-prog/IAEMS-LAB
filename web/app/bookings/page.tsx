"use client";

import { useEffect, useState } from "react";

type LabItem = { id: number; name: string };
type Booking = {
  id: number;
  studentName: string;
  studentCode: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  lab: { id: number; name: string };
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [labId, setLabId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [date, setDate] = useState("2026-12-17");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    const [bRes, lRes] = await Promise.all([fetch("/api/bookings"), fetch("/api/labs")]);
    setBookings(await bRes.json());
    setLabs(await lRes.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ labId: Number(labId), studentName, studentCode, date, startTime, endTime }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Booking failed");
    setSuccess("Booking submitted successfully!");
    setStudentName("");
    setStudentCode("");
    load();
  }

  async function updateStatus(id: number, status: string) {
    await fetch(`/api/bookings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <section className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#142544] via-[#1B335B] to-[#2B4C8C] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
          Smart Scheduling
        </span>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Lab Bookings</h1>
        <p className="mt-1 text-sm text-blue-100/90">
          Reserve a laboratory time slot. Overlapping reservations are automatically prevented by the backend.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={submitBooking} className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#14213D]">📅 New Booking Request</h2>
          <div className="space-y-3">
            <select value={labId} onChange={(e) => setLabId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
              <option value="">Select Lab...</option>
              {labs.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <input placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            <input placeholder="Student ID (e.g. 2310039)" value={studentCode} onChange={(e) => setStudentCode(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            </div>
          </div>
          {error && <p className="rounded-lg bg-red-50 p-2.5 text-xs font-bold text-red-600">{error}</p>}
          {success && <p className="rounded-lg bg-emerald-50 p-2.5 text-xs font-bold text-emerald-700">{success}</p>}
          <button className="w-full rounded-xl bg-[#1B335B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#142544] cursor-pointer">
            Submit Booking
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-[#14213D]">All Reservations ({bookings.length})</h2>
          {bookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No bookings yet. Submit the first reservation!
            </div>
          )}
          {bookings.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="font-extrabold text-[#14213D]">
                  {b.lab?.name} · <span className="text-blue-700">{b.studentName}</span> ({b.studentCode})
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  🗓 {b.date.slice(0, 10)} · 🕒 {b.startTime} – {b.endTime}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    b.status === "Approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : b.status === "Rejected"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {b.status}
                </span>
                <button onClick={() => updateStatus(b.id, "Approved")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer">
                  Approve
                </button>
                <button onClick={() => updateStatus(b.id, "Rejected")} className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer">
                  Reject
                </button>
                <button onClick={() => remove(b.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}