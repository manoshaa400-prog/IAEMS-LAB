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
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14213D]">University Laboratories</h1>
          <p className="text-sm text-slate-600">
            Browse IAEMS labs, check capacity, location, and installed software.
          </p>
        </div>
        <Link
          href="/labs/new"
          className="rounded-lg bg-[#1B335B] px-4 py-2.5 font-semibold text-white hover:bg-[#142544] transition"
        >
          + Add Lab
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Labs</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1B335B]">{allLabs.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Available Now</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{availableCount}</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Workstations</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1B335B]">{totalCapacity} PCs</p>
        </div>
      </div>

      {/* Search Bar */}
      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by lab name, building, or software (e.g. Lab 3, MATLAB, Adobe)..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-[#1B335B] focus:outline-none"
        />
        <button className="rounded-lg bg-[#1B335B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142544] cursor-pointer">
          Search
        </button>
      </form>

      {labs.length === 0 && (
        <p className="rounded-xl border bg-white p-8 text-center text-slate-500">
          No laboratories found matching your search.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {labs.map((lab) => (
          <Link
            key={lab.id}
            href={`/labs/${lab.id}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#1B335B] hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl font-bold text-[#14213D]">{lab.name}</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  lab.status === "Available"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {lab.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {lab.building} · {lab.floor} · Room {lab.roomNumber}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1B335B]">
              Capacity: {lab.capacity} Workstations
            </p>
            <p className="mt-3 line-clamp-2 text-xs text-slate-500">{lab.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}