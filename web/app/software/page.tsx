"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type LabItem = { id: number; name: string; building: string; floor: string; roomNumber: string; status: string };
type SoftwareItem = { id: number; name: string; version: string; labs: { lab: LabItem }[] };

export default function SoftwarePage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SoftwareItem[]>([]);
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [labId, setLabId] = useState("");
  const [msg, setMsg] = useState("");

  async function load(q = "") {
    const res = await fetch(`/api/software/search?q=${encodeURIComponent(q)}`);
    setResults(await res.json());
  }

  useEffect(() => {
    load();
    fetch("/api/labs").then((r) => r.json()).then(setLabs);
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    load(query);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/software", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, version, labId: labId ? Number(labId) : undefined }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error ?? "Failed to add software");
    setName("");
    setVersion("");
    setMsg("Software added & linked successfully!");
    load(query);
  }

  return (
    <section className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#142544] via-[#1B335B] to-[#2B4C8C] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
          Software Directory
        </span>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Software Search</h1>
        <p className="mt-1 text-sm text-blue-100/90">
          Search for any program (MATLAB, VS Code, Adobe Premiere) to instantly find which labs have it installed.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search software name (e.g. MATLAB, Adobe, VS Code)..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-[#1B335B] focus:outline-none"
        />
        <button className="rounded-xl bg-[#1B335B] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#142544] cursor-pointer">
          Search
        </button>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          {results.map((sw) => (
            <div key={sw.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#14213D]">💻 {sw.name}</h2>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  v{sw.version}
                </span>
              </div>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Available in Labs
              </p>
              {sw.labs.length === 0 ? (
                <p className="mt-1 text-sm text-slate-400">Not linked to any lab yet.</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {sw.labs.map(({ lab }) => (
                    <Link
                      key={lab.id}
                      href={`/labs/${lab.id}`}
                      className="rounded-lg border border-slate-200 bg-[#F3F5FA] px-3 py-1.5 text-xs font-bold text-[#1B335B] hover:border-blue-300 hover:bg-blue-50 transition"
                    >
                      {lab.name} · Room {lab.roomNumber}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#14213D]">+ Add & Link Software</h2>
          <div className="space-y-3">
            <input
              placeholder="Software (e.g. MATLAB)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Version (e.g. R2024b)"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={labId}
              onChange={(e) => setLabId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="">Select Lab...</option>
              {labs.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          {msg && <p className="text-sm font-bold text-emerald-600">{msg}</p>}
          <button className="w-full rounded-xl bg-[#1B335B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#142544] cursor-pointer">
            Save Software
          </button>
        </form>
      </div>
    </section>
  );
}