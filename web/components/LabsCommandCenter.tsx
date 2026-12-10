"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface LabItem {
  id: number;
  name: string;
  building: string;
  floor: string;
  roomNumber: string;
  capacity: number;
  status: string;
  description: string;
}

export default function LabsCommandCenter({
  initialLabs,
}: {
  initialLabs: LabItem[];
}) {
  const [labs, setLabs] = useState<LabItem[]>(initialLabs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedFloor, setSelectedFloor] = useState<string>("All Floors");
  const [selectedLabId, setSelectedLabId] = useState<number | null>(
    initialLabs[0]?.id ?? null
  );
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState("Live");

  async function syncNow() {
    try {
      setSyncing(true);
      const res = await fetch("/api/labs", { cache: "no-store" });
      if (res.ok) {
        const fresh: LabItem[] = await res.json();
        setLabs(fresh);
        setLastSynced("Just now");
      }
    } finally {
      setSyncing(false);
    }
  }

  const floors = useMemo(() => {
    const unique = Array.from(new Set(labs.map((l) => l.floor))).filter(Boolean);
    return ["All Floors", ...unique];
  }, [labs]);

  const floorLabs = useMemo(() => {
    if (selectedFloor === "All Floors") return labs;
    return labs.filter((l) => l.floor === selectedFloor);
  }, [labs, selectedFloor]);

  const selectedLab = useMemo(
    () => labs.find((l) => l.id === selectedLabId) ?? floorLabs[0] ?? null,
    [labs, floorLabs, selectedLabId]
  );

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labs.filter((l) => {
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Available" && l.status === "Available") ||
        (statusFilter === "Maintenance" && l.status !== "Available");

      const matchesSearch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.building.toLowerCase().includes(q) ||
        l.roomNumber.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [labs, search, statusFilter]);

  const availableCount = labs.filter((l) => l.status === "Available").length;
  const maintenanceCount = labs.length - availableCount;
  const totalPcs = labs.reduce((sum, l) => sum + l.capacity, 0);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Top Command Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
            <span>IAEMS Campus Operations</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {lastSynced}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Laboratory Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor real-time room status, explore campus floor maps, and inspect workstation capacity.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={syncNow}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            <svg
              className={`h-4 w-4 text-blue-600 ${syncing ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            {syncing ? "Syncing..." : "Refresh Live Data"}
          </button>

          <Link
            href="/labs/new"
            className="rounded-xl bg-[#0B1736] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Lab
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Laboratories
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900">{labs.length}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              Active Directory
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Available Now
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-emerald-600">
              {availableCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Ready
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Maintenance / Busy
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-amber-600">
              {maintenanceCount}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
              Monitored
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Workstations
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-blue-600">{totalPcs}</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              PCs Online
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Floor Map Section */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Interactive Campus Floor Map
            </h2>
            <p className="text-xs text-slate-500">
              Select a floor and click any laboratory room block to inspect its live details.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {floors.map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => setSelectedFloor(floor)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  selectedFloor === floor
                    ? "bg-[#0B1736] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {floor}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Architectural Blueprint Grid */}
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span>Floor Blueprint · {selectedFloor}</span>
              <span>{floorLabs.length} Rooms Mapped</span>
            </div>

            {floorLabs.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                No rooms mapped on this floor.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {floorLabs.map((lab) => {
                  const isSelected = selectedLab?.id === lab.id;
                  const isAvail = lab.status === "Available";
                  return (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => setSelectedLabId(lab.id)}
                      className={`group relative flex flex-col justify-between rounded-xl border-2 p-4 text-left transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/70 shadow-md ring-4 ring-blue-500/10"
                          : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-extrabold text-white">
                          Room {lab.roomNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isAvail
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isAvail ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {lab.status}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="font-extrabold text-slate-900 group-hover:text-blue-700">
                          {lab.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {lab.building} · {lab.floor}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-bold text-slate-600">
                        <span>{lab.capacity} Workstations</span>
                        <span className="text-blue-600">
                          {isSelected ? "Selected ●" : "Inspect →"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Room Inspector Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 p-5">
            {selectedLab ? (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                      Room Inspector
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                      #{selectedLab.roomNumber}
                    </span>
                  </div>

                  <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                    {selectedLab.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {selectedLab.building} · {selectedLab.floor}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {selectedLab.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-400">CAPACITY</div>
                      <div className="mt-0.5 text-base font-extrabold text-slate-900">
                        {selectedLab.capacity} PCs
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-400">STATUS</div>
                      <div
                        className={`mt-0.5 text-base font-extrabold ${
                          selectedLab.status === "Available"
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}
                      >
                        {selectedLab.status}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <Link
                    href={`/labs/${selectedLab.id}`}
                    className="flex w-full items-center justify-center rounded-xl bg-[#0B1736] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    Open Full Lab & QR Pass →
                  </Link>
                  <Link
                    href="/bookings"
                    className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Book This Laboratory
                  </Link>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-sm text-slate-400">
                Select a lab room on the map to inspect it.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Directory Search & Filter Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter labs by name, building, room number, or description..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm text-slate-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {["All", "Available", "Maintenance"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                statusFilter === tab
                  ? "bg-[#0B1736] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Premium Laboratory Cards Grid */}
      {filteredLabs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No laboratories match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredLabs.map((lab) => {
            const isAvail = lab.status === "Available";
            const capacityPct = Math.min(100, Math.round((lab.capacity / 60) * 100));

            return (
              <Link
                key={lab.id}
                href={`/labs/${lab.id}`}
                className="card-interactive group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {lab.building}
                      </span>
                      <h3 className="mt-0.5 text-lg font-extrabold text-slate-900 transition group-hover:text-blue-700">
                        {lab.name}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isAvail
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isAvail ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                        }`}
                      />
                      {lab.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                      {lab.floor}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                      Room {lab.roomNumber}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
                    {lab.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Workstation Capacity</span>
                      <span className="text-slate-900">{lab.capacity} PCs</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
                        style={{ width: `${capacityPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400">QR Pass Ready</span>
                    <span className="text-blue-600 transition group-hover:translate-x-1">
                      View Details & QR →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}