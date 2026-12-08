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
      <div>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Lab Bookings</h1>
        <p className="text-sm text-slate-600">
          Reserve a lab time slot. Overlapping bookings are automatically blocked by the backend.
        </p>
      </div>

      <form onSubmit={submitBooking} className="rounded-xl border bg-white p-6 shadow-sm space-y-4 max-w-3xl">
        <h2 className="text-lg font-bold text-[#14213D]">New Booking Request</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select value={labId} onChange={(e) => setLabId(e.target.value)} className="rounded-lg border px-3 py-2 text-sm bg-white">
            <option value="">Select Lab...</option>
            {labs.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <input placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
          <input placeholder="Student ID (e.g. 2310039)" value={studentCode} onChange={(e) => setStudentCode(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
        </div>
        {error && <p className="text-sm font-bold text-red-600">{error}</p>}
        {success && <p className="text-sm font-bold text-emerald-600">{success}</p>}
        <button className="rounded-lg bg-[#1B335B] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
          Submit Booking
        </button>
      </form>

      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm">
            <div>
              <p className="font-bold text-[#14213D]">
                {b.lab?.name} — {b.studentName} ({b.studentCode})
              </p>
              <p className="text-sm text-slate-600">
                {b.date.slice(0, 10)} · {b.startTime} to {b.endTime}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {b.status}
              </span>
              <button onClick={() => updateStatus(b.id, "Approved")} className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer">
                Approve
              </button>
              <button onClick={() => updateStatus(b.id, "Rejected")} className="rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer">
                Reject
              </button>
              <button onClick={() => remove(b.id)} className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}