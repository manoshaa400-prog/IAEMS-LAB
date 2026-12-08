import { notFound } from "next/navigation";
import LabForm from "@/components/LabForm";
import { getLabById } from "@/lib/labs";
export default async function EditLabPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lab = await getLabById(Number(id));
  if (!lab) notFound();

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-extrabold text-[#14213D]">Edit {lab.name}</h1>
      <LabForm
        id={lab.id}
        initial={{
          name: lab.name,
          building: lab.building,
          floor: lab.floor,
          roomNumber: lab.roomNumber,
          capacity: lab.capacity,
          status: lab.status,
          description: lab.description,
        }}
      />
    </section>
  );
}