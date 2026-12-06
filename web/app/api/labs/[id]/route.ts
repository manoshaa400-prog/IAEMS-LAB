import { CORS } from "@/lib/cors";
import { checkLab, deleteLab, getLabById, updateLab, type LabInput } from "@/lib/labs";

type Ctx = { params: Promise<{ id: string }> };

const notFound = () =>
  Response.json({ error: "Lab not found" }, { status: 404, headers: CORS });

export async function GET(_request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  const lab = await getLabById(id);
  if (!lab) return notFound();
  return Response.json(lab, { headers: CORS });
}

export async function PUT(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (!(await getLabById(id))) return notFound();

  const body = (await request.json()) as Partial<LabInput>;
  const error = checkLab(body);
  if (error) {
    return Response.json({ error }, { status: 400, headers: CORS });
  }

  const lab = await updateLab(id, {
    name: body.name!.trim(),
    building: body.building!.trim(),
    floor: body.floor!.trim(),
    roomNumber: body.roomNumber!.trim(),
    capacity: Number(body.capacity),
    status: body.status?.trim() || "Available",
    description: body.description?.trim() ?? "",
  });

  return Response.json(lab, { headers: CORS });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (!(await getLabById(id))) return notFound();
  await deleteLab(id);
  return Response.json({ deleted: id }, { headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}