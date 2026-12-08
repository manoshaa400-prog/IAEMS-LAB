"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  id?: number;
  initial?: {
    name: string;
    building: string;
    floor: string;
    roomNumber: string;
    capacity: number;
    status: string;
    description: string;
  };
};

export default function LabForm({ id, initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(
    initial ?? {
      name: "",
      building: "",
      floor: "",
      roomNumber: "",
      capacity: 30,
      status: "Available",
      description: "",
    }
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch(id ? `/api/labs/${id}` : "/api/labs", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      return setError(data.error ?? "Something went wrong");
    }

    router.push(id ? `/labs/${id}` : "/labs");
    router.refresh();
  }

  const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-[#1B335B] focus:outline-none";

  return (
    <form onSubmit={save} className="flex max-w-xl flex-col gap-4 rounded-xl border bg-white p-6 shadow-sm">
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">Lab Name</label>
        <input className={field} placeholder="e.g. Lab 3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">Building</label>
          <input className={field} placeholder="Main Building" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">Floor</label>
          <input className={field} placeholder="2nd Floor" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">Room Number</label>
          <input className={field} placeholder="203" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">Capacity (PCs)</label>
          <input className={field} type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">Status</label>
          <select className={field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">Description & Installed Software</label>
        <textarea className={field} rows={4} placeholder="PC specs, MATLAB, VS Code, Adobe..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      {error && <p className="font-semibold text-red-600">{error}</p>}

      <button disabled={saving} className="rounded-lg bg-[#1B335B] px-5 py-2.5 font-semibold text-white hover:bg-[#142544] disabled:opacity-50 cursor-pointer">
        {saving ? "Saving…" : id ? "Save Changes" : "Add Lab"}
      </button>
    </form>
  );
}