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
    setMsg("Software added & linked!");
    load(query);
  }

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Software Search</h1>
        <p className="text-sm text-slate-600">
          Search for any program (e.g. MATLAB, VS Code, Adobe Premiere) to see which labs have it installed.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search software name (e.g. MATLAB)..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-[#1B335B] focus:outline-none"
        />
        <button className="rounded-lg bg-[#1B335B] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer">
          Search
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {results.map((sw) => (
          <div key={sw.id} className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#14213D]">{sw.name}</h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                v{sw.version}
              </span>
            </div>
            <p className="mt-3 text-xs font-bold uppercase text-slate-500">Installed in:</p>
            {sw.labs.length === 0 ? (
              <p className="mt-1 text-sm text-slate-400">Not linked to any lab yet.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {sw.labs.map(({ lab }) => (
                  <Link
                    key={lab.id}
                    href={`/labs/${lab.id}`}
                    className="rounded-lg bg-[#F3F5FA] px-3 py-1.5 text-xs font-bold text-[#1B335B] hover:bg-blue-100"
                  >
                    {lab.name} (Room {lab.roomNumber})
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add & Link Software */}
      <form onSubmit={handleAdd} className="rounded-xl border bg-white p-6 shadow-sm space-y-4 max-w-2xl">
        <h2 className="text-lg font-bold text-[#14213D]">Add & Link Software to a Lab</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            placeholder="Software (e.g. MATLAB)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
          />
          <input
            placeholder="Version (e.g. R2024b)"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
          />
          <select
            value={labId}
            onChange={(e) => setLabId(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm bg-white"
          >
            <option value="">Select Lab...</option>
            {labs.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
        {msg && <p className="text-sm font-semibold text-[#1B335B]">{msg}</p>}
        <button className="rounded-lg bg-[#1B335B] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          + Save Software
        </button>
      </form>
    </section>
  );
}