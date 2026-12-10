"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface LinkedLab {
  id: number;
  name: string;
  building: string;
  floor: string;
  roomNumber: string;
  status: string;
}

interface SoftwareEntry {
  id: number | string;
  name: string;
  version?: string;
  category?: string;
  labs?: Array<{ lab?: LinkedLab } | LinkedLab>;
}

const POPULAR_TOOLS = ["VS Code", "MATLAB", "Python", "Adobe", "Blender", "MySQL"];

export default function SoftwarePage() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SoftwareEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchSoftware(searchTerm = "") {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(
        `/api/software/search?q=${encodeURIComponent(searchTerm.trim())}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load software catalog");
      }
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load software");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSoftware("");
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchSoftware(query);
  }

  function normalizeLabs(rawLabs: SoftwareEntry["labs"]): LinkedLab[] {
    if (!Array.isArray(rawLabs)) return [];
    return rawLabs
      .map((entry) => {
        if ("lab" in entry && entry.lab) return entry.lab;
        if ("id" in entry && "name" in entry) return entry as LinkedLab;
        return null;
      })
      .filter((lab): lab is LinkedLab => Boolean(lab));
  }

  return (
    <section className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Software & Lab Finder
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Installed Software Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search required tools and jump straight to the IAEMS laboratory rooms that have them installed.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
          {items.length} Software Entries
        </div>
      </div>

      {/* 2-Column Layout: Left Controls & Quick Filters | Right Results Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm space-y-4"
          >
            <div>
              <label
                htmlFor="software-search"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Search by Tool Name
              </label>
              <input
                id="software-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. MATLAB, VS Code, Premiere..."
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0B1736] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
              >
                Search Catalog
              </button>
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    fetchSoftware("");
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quick Filter Tags
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {POPULAR_TOOLS.map((tool) => {
                  const active = query.toLowerCase() === tool.toLowerCase();
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => {
                        setQuery(tool);
                        fetchSoftware(tool);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </div>

        {/* Right Column (8 cols) */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500 shadow-sm">
              Loading software catalog...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-bold text-red-700">
              {error}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No software matched your search query.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {items.map((sw, idx) => {
                const linkedLabs = normalizeLabs(sw.labs);
                return (
                  <div
                    key={String(sw.id ?? idx)}
                    className="card-interactive flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {sw.name}
                        </h2>
                        {sw.version && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200">
                            v{sw.version}
                          </span>
                        )}
                      </div>

                      {sw.category && (
                        <div className="mt-1 text-xs font-semibold text-slate-400">
                          {sw.category}
                        </div>
                      )}

                      <div className="mt-4">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Available In Laboratories
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {linkedLabs.length === 0 ? (
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                              Unassigned
                            </span>
                          ) : (
                            linkedLabs.map((lab) => (
                              <Link
                                key={lab.id}
                                href={`/labs/${lab.id}`}
                                className="rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 text-xs font-bold text-blue-800 transition hover:bg-blue-600 hover:text-white"
                              >
                                {lab.name} · Room {lab.roomNumber}
                              </Link>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-slate-500">
                      <span>{linkedLabs.length} Lab(s)</span>
                      <Link href="/bookings" className="text-blue-600 hover:underline">
                        Reserve Slot →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}