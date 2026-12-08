import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteLabButton from "@/components/DeleteLabButton";
import LabQrCode from "@/components/LabQrCode";
import { getLabById } from "@/lib/labs";

export default async function LabDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lab = await getLabById(Number(id));
  if (!lab) notFound();

  return (
    <article className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              IAEMS Laboratory Profile
            </p>
            <h1 className="mt-1 text-3xl font-black text-[#14213D]">{lab.name}</h1>
          </div>
          <span
            className={`rounded-full px-3.5 py-1 text-xs font-bold ${
              lab.status === "Available"
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
            }`}
          >
            {lab.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F3F5FA] p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Building</p>
            <p className="mt-1 font-bold text-slate-800">{lab.building}</p>
          </div>
          <div className="rounded-xl bg-[#F3F5FA] p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Floor & Room</p>
            <p className="mt-1 font-bold text-slate-800">{lab.floor} · Room {lab.roomNumber}</p>
          </div>
          <div className="rounded-xl bg-[#F3F5FA] p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Capacity</p>
            <p className="mt-1 font-bold text-[#1B335B]">{lab.capacity} Workstations</p>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Lab Specifications
          </h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">
            {lab.description}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Installed Software ({lab.software.length})
          </h2>
          {lab.software.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">
              No software linked yet.{" "}
              <Link href="/software" className="font-semibold text-blue-600 underline">
                Link software →
              </Link>
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {lab.software.map((item) => (
                <span
                  key={item.id}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1B335B]"
                >
                  {item.software.name} ({item.software.version})
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <Link
            href={`/labs/${lab.id}/edit`}
            className="rounded-xl bg-amber-500 px-4 py-2 font-bold text-white hover:bg-amber-600 transition"
          >
            Edit Lab
          </Link>
          <DeleteLabButton id={lab.id} />
          <Link
            href="/bookings"
            className="rounded-xl bg-[#1B335B] px-4 py-2 font-bold text-white hover:bg-[#142544] transition"
          >
            Book This Lab
          </Link>
          <Link
            href="/labs"
            className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            ← Back
          </Link>
        </div>
      </div>

      <div>
        <LabQrCode labId={lab.id} labName={lab.name} />
      </div>
    </article>
  );
}