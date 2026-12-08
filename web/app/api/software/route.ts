import { CORS } from "@/lib/cors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const software = await prisma.software.findMany({
    orderBy: { name: "asc" },
    include: {
      labs: { include: { lab: { select: { id: true, name: true, building: true, floor: true, roomNumber: true, status: true } } } },
    },
  });
  return Response.json(software, { headers: CORS });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, version, labId } = body;

  if (!name?.trim() || !version?.trim()) {
    return Response.json({ error: "Software name and version are required" }, { status: 400, headers: CORS });
  }

  const sw = await prisma.software.upsert({
    where: { name: name.trim() },
    update: { version: version.trim() },
    create: { name: name.trim(), version: version.trim() },
  });

  if (labId) {
    await prisma.labSoftware.upsert({
      where: { labId_softwareId: { labId: Number(labId), softwareId: sw.id } },
      update: {},
      create: { labId: Number(labId), softwareId: sw.id },
    });
  }

  return Response.json(sw, { status: 201, headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}