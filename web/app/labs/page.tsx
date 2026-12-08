import Link from "next/link";
import { getLabs } from "@/lib/labs";

export default async function LabsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const allLabs = await getLabs();
  const query = q.trim().toLowerCase();

  const labs = query
    ? allLabs.filter(
        (l) =>
          l.name.toLowerCase().includes(query) ||
          l.building.toLowerCase().includes(query) ||
          l.description.toLowerCase().includes(query)
      )
    : allLabs;

  const availableCount = allLabs.filter((l) => l.status === "Available").length;
  const totalCapacity = allLabs.reduce((sum, l) => sum + l.capacity, 0);

  return (
    <section className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#142544] via-[#1B335B] to-[#2B4C8C] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
              IAEMS Academy · MMI Portal
            </span>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Smart Laboratory Directory
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Locate academy labs, check real-time availability, discover installed software, book time slots, or scan any lab QR code.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-sm">
              <p className="text-2xl font-black">{allLabs.length}</p>
              <p className="text-[11px] font-semibold uppercase text-blue-200">Total Labs</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-sm">
              <p className="text-2xl font-black text-emerald-300">{availableCount}</p>
              <p className="text-[11px] font-semibold uppercase text-blue-200">Available</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-sm">
              <p className="text-2xl font-black text-sky-300">{totalCapacity}</p>
              <p className="text-[11px] font-semibold uppercase text-blue-200">Total PCs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <form className="flex flex-col gap-2 sm:flex-row">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by lab name, building, or software (e.g. Lab 3, MATLAB, Adobe)..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-[#1B335B] focus:outline-none focus:ring-2 focus:ring-[#1B335B]/15"
        />
        <button className="rounded-xl bg-[#1B335B] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#142544] transition cursor-pointer">
          Search Labs
        </button>
      </form>

      {labs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No laboratories found matching your search.
        </div>
      )}

      {/* Lab Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {labs.map((lab) => (
          <Link
            key={lab.id}
            href={`/labs/${lab.id}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#14213D] group-hover:text-blue-700 transition">
                  {lab.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                    lab.status === "Available"
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      lab.status === "Available" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {lab.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                <span className="rounded-md bg-slate-100 px-2.5 py-1">🏢 {lab.building}</span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">📍 {lab.floor} · Room {lab.roomNumber}</span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
                {lab.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-bold">
              <span className="text-[#1B335B]">💻 {lab.capacity} Workstations</span>
              <span className="text-blue-600 group-hover:translate-x-1 transition">
                View & QR →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
