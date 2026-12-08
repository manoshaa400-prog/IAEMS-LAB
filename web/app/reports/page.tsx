"use client";

import { useEffect, useState } from "react";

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

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [labId, setLabId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [equipment, setEquipment] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const [rRes, lRes] = await Promise.all([fetch("/api/reports"), fetch("/api/labs")]);
    setReports(await rRes.json());
    setLabs(await lRes.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ labId: Number(labId), studentName, equipment, description }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error ?? "Failed to submit report");
    setStudentName("");
    setEquipment("");
    setDescription("");
    setMsg("Report submitted successfully!");
    load();
  }

  async function updateStatus(id: number, status: string) {
    await fetch(`/api/reports/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/reports/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <section className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#142544] via-[#1B335B] to-[#2B4C8C] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
          Maintenance & Support
        </span>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Problem Reports</h1>
        <p className="mt-1 text-sm text-blue-100/90">
          Report faulty PCs, hardware issues, or missing software and track administrator resolution in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={submitReport} className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#14213D]">🛠 Report an Issue</h2>
          <div className="space-y-3">
            <select value={labId} onChange={(e) => setLabId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
              <option value="">Select Lab...</option>
              {labs.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <input placeholder="Your Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            <input placeholder="PC / Software (e.g. PC-12)" value={equipment} onChange={(e) => setEquipment(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            <textarea rows={3} placeholder="Describe the problem..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
          </div>
          {msg && <p className="text-sm font-bold text-emerald-600">{msg}</p>}
          <button className="w-full rounded-xl bg-[#1B335B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#142544] cursor-pointer">
            Submit Report
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-[#14213D]">Reported Issues ({reports.length})</h2>
          {reports.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No problem reports yet.
            </div>
          )}
          {reports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="font-extrabold text-[#14213D]">
                  {r.lab?.name} · <span className="text-blue-700">{r.equipment}</span>
                  <span className="ml-2 text-xs font-medium text-slate-400">by {r.studentName}</span>
                </p>
                <p className="mt-1 text-sm text-slate-600">{r.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={r.status}
                  onChange={(e) => updateStatus(r.id, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button onClick={() => remove(r.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer">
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