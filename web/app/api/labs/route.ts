import { CORS } from "@/lib/cors";
import { checkLab, createLab, getLabs, type LabInput } from "@/lib/labs";

export async function GET() {
  const labs = await getLabs();
  return Response.json(labs, { headers: CORS });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<LabInput>;
  const error = checkLab(body);
  if (error) {
    return Response.json({ error }, { status: 400, headers: CORS });
  }

  const lab = await createLab({
    name: body.name!.trim(),
    building: body.building!.trim(),
    floor: body.floor!.trim(),
    roomNumber: body.roomNumber!.trim(),
    capacity: Number(body.capacity),
    status: body.status?.trim() || "Available",
    description: body.description?.trim() ?? "",
  });

  return Response.json(lab, { status: 201, headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}