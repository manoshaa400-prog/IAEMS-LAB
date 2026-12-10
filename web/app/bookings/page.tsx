"use client";

import { useCallback, useEffect, useState } from "react";

interface LabOption {
  id: number;
  name: string;
  roomNumber: string;
  floor: string;
  status: string;
}

interface BookingRecord {
  id: number;
  labId: number;
  studentName: string;
  studentCode: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose?: string;
  status?: string;
  lab?: {
    id: number;
    name: string;
    roomNumber?: string;
  };
}

export default function BookingsPage() {
  const [labs, setLabs] = useState<LabOption[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [labId, setLabId] = useState("1");
  const [studentName, setStudentName] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [date, setDate] = useState("2026-12-17");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [purpose, setPurpose] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [labsRes, bookingsRes] = await Promise.all([
        fetch("/api/labs", { cache: "no-store" }),
        fetch("/api/bookings", { cache: "no-store" }),
      ]);

      if (labsRes.ok) {
        const labsData: LabOption[] = await labsRes.json();
        setLabs(labsData);
        if (labsData.length > 0 && !labsData.some((l) => String(l.id) === labId)) {
          setLabId(String(labsData[0].id));
        }
      }

      if (bookingsRes.ok) {
        const bookingsData: BookingRecord[] = await bookingsRes.json();
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      }
    } finally {
      setLoading(false);
    }
  }, [labId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!studentName.trim() || !studentCode.trim()) {
      setFeedback({
        type: "err",
        text: "Please enter both student name and student ID.",
      });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labId: Number(labId),
          studentName: studentName.trim(),
          studentCode: studentCode.trim(),
          date,
          startTime,
          endTime,
          purpose: purpose.trim() || "Academic Lab Session",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Booking conflict or invalid slot");
      }

      setStudentName("");
      setStudentCode("");
      setPurpose("");
      setFeedback({
        type: "ok",
        text: "Laboratory time slot reserved successfully.",
      });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Could not submit booking",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Slot Reservation & Conflict Guard
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Laboratory Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Reserve a lab session while preventing overlapping time slots on the same room.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
          {bookings.length} Scheduled Bookings
        </div>
      </div>

      {/* 2-Column Layout: Left Booking Form | Right Active Schedule */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (5 cols) */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-5 h-fit"
        >
          <h2 className="text-base font-extrabold text-slate-900">
            Reserve Lab Time Slot
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Laboratory
            </label>
            {labs.length > 0 ? (
              <select
                value={labId}
                onChange={(e) => setLabId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {labs.map((lab) => (
                  <option key={lab.id} value={String(lab.id)}>
                    {lab.name} (Room {lab.roomNumber} · {lab.status})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                value={labId}
                onChange={(e) => setLabId(e.target.value)}
                placeholder="Lab ID (e.g. 1)"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Student Name
              </label>
              <input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Full name"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Student ID
              </label>
              <input
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                placeholder="e.g. 2310039"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Start
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                End
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Session Purpose
            </label>
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Graduation demo prep or course workshop"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-red-50 text-red-700 ring-1 ring-red-200"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#0B1736] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Checking Availability..." : "Confirm Booking"}
          </button>
        </form>

        {/* Right Column (7 cols) */}
        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500 shadow-sm">
              Loading booking schedule...
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No lab bookings recorded yet.
            </div>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                className="card-interactive flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900">
                      {booking.lab?.name ?? `Lab #${booking.labId}`}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                      {booking.date?.slice(0, 10)}
                    </span>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                      {booking.startTime} – {booking.endTime}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-600">
                    {booking.studentName} · ID: {booking.studentCode}
                  </div>

                  {booking.purpose && (
                    <p className="text-xs text-slate-500">{booking.purpose}</p>
                  )}
                </div>

                <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                  {booking.status ?? "Confirmed"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}