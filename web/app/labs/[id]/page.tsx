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
      <div className="space-y-5 rounded-xl border bg-white p-6 shadow-sm md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold text-[#14213D]">{lab.name}</h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              lab.status === "Available"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {lab.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F3F5FA] p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Location</p>
            <p className="font-semibold text-slate-800">
              {lab.building} · {lab.floor} · Room {lab.roomNumber}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Capacity</p>
            <p className="font-semibold text-slate-800">{lab.capacity} Workstations</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase text-slate-500">
            Description & Installed Software
          </h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">
            {lab.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/labs/${lab.id}/edit`}
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white hover:bg-amber-600 transition"
          >
            Edit Lab
          </Link>
          <DeleteLabButton id={lab.id} />
          <Link
            href="/labs"
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            ← Back to Labs
          </Link>
        </div>
      </div>

      <div>
        <LabQrCode labId={lab.id} labName={lab.name} />
      </div>
    </article>
  );
}