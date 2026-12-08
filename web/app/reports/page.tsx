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
    setMsg("Report submitted!");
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
      <div>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Problem Reports</h1>
        <p className="text-sm text-slate-600">Report faulty PCs or missing software and track admin resolution.</p>
      </div>

      <form onSubmit={submitReport} className="rounded-xl border bg-white p-6 shadow-sm space-y-4 max-w-2xl">
        <h2 className="text-lg font-bold text-[#14213D]">Report an Issue</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select value={labId} onChange={(e) => setLabId(e.target.value)} className="rounded-lg border px-3 py-2 text-sm bg-white">
            <option value="">Select Lab...</option>
            {labs.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <input placeholder="Your Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
          <input placeholder="PC / Software (e.g. PC-12)" value={equipment} onChange={(e) => setEquipment(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
        </div>
        <textarea rows={3} placeholder="Describe the problem..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
        {msg && <p className="text-sm font-bold text-[#1B335B]">{msg}</p>}
        <button className="rounded-lg bg-[#1B335B] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
          Submit Report
        </button>
      </form>

      <div className="space-y-3">
        {reports.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm">
            <div>
              <p className="font-bold text-[#14213D]">
                {r.lab?.name} · {r.equipment} <span className="text-xs font-normal text-slate-500">by {r.studentName}</span>
              </p>
              <p className="text-sm text-slate-600 mt-1">{r.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={r.status}
                onChange={(e) => updateStatus(r.id, e.target.value)}
                className="rounded-lg border px-2.5 py-1 text-xs font-bold bg-slate-50"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <button onClick={() => remove(r.id)} className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}