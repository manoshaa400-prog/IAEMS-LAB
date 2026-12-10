"use client";

import { useEffect, useMemo, useState } from "react";

type LabItem = { id: number; name: string };
type Report = {
  id: number;
  studentName: string;
  equipment: string;
  description: string;
  status: string;
  createdAt: string;
  lab: { id: number; name: string };
};

const STATUS_TABS = ["All", "Open", "In Progress", "Resolved"] as const;

function getStatusBadgeStyle(status: string) {
  switch (status) {
    case "Resolved":
      return {
        badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
        dot: "bg-emerald-500",
      };
    case "In Progress":
      return {
        badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
        dot: "bg-amber-500 animate-pulse",
      };
    default:
      return {
        badge: "bg-red-50 text-red-700 ring-1 ring-red-200",
        dot: "bg-red-500",
      };
  }
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [labId, setLabId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [equipment, setEquipment] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const [rRes, lRes] = await Promise.all([fetch("/api/reports"), fetch("/api/labs")]);
    const rData = await rRes.json();
    const lData = await lRes.json();
    setReports(Array.isArray(rData) ? rData : []);
    setLabs(Array.isArray(lData) ? lData : []);
  }

  useEffect(() => {
    load();
  }, []);

  const filteredReports = useMemo(() => {
    if (statusFilter === "All") return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const openCount = reports.filter((r) => r.status === "Open").length;
  const inProgressCount = reports.filter((r) => r.status === "In Progress").length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labId: Number(labId),
          studentName,
          equipment,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error ?? "Failed to submit report" });
        return;
      }
      setStudentName("");
      setEquipment("");
      setDescription("");
      setMsg({ type: "ok", text: "Report submitted successfully!" });
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    await fetch(`/api/reports/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  async function remove(id: number) {
    await fetch(`/api/reports/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <section className="space-y-6 animate-fade-up">
      {/* Header + Live Counters */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Maintenance & Support Desk
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Problem Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Report faulty PCs, hardware issues, or missing software and track resolution status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-red-700">
            {openCount} Open
          </span>
          <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-700">
            {inProgressCount} In Progress
          </span>
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700">
            {resolvedCount} Resolved
          </span>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Issue Submission Form (4 cols) */}
        <form
          onSubmit={submitReport}
          className="h-fit space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <h2 className="text-base font-extrabold text-slate-900">Report an Issue</h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Laboratory
              </label>
              <select
                value={labId}
                onChange={(e) => setLabId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="">Select Lab...</option>
                {labs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Reporter Name
              </label>
              <input
                placeholder="Your Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Equipment / Software
              </label>
              <input
                placeholder="PC / Software (e.g. PC-12)"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Issue Details
              </label>
              <textarea
                rows={3}
                placeholder="Describe the problem..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {msg && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                msg.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-red-50 text-red-700 ring-1 ring-red-200"
              }`}
            >
              {msg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#0B1736] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>

        {/* Right Column: Filter Bar + Reported Issues List (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-sm">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Reported Issues ({filteredReports.length})
            </span>

            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    statusFilter === tab
                      ? "bg-[#0B1736] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No problem reports in this filter.
            </div>
          )}

          <div className="space-y-3">
            {filteredReports.map((r) => {
              const style = getStatusBadgeStyle(r.status);
              return (
                <div
                  key={r.id}
                  className="card-interactive flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-slate-900">
                        {r.lab?.name ?? "Laboratory"}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                        {r.equipment}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        {r.status}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600">{r.description}</p>

                    <div className="text-xs font-medium text-slate-400">
                      Reported by {r.studentName}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      value={r.status}
                      onChange={(e) => updateStatus(r.id, e.target.value)}
                      aria-label={`Change status for report ${r.id}`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => remove(r.id)}
                      className="rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}