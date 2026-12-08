import { CORS } from "@/lib/cors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const reports = await prisma.problemReport.findMany({
    orderBy: { createdAt: "desc" },
    include: { lab: { select: { id: true, name: true, roomNumber: true } } },
  });
  return Response.json(reports, { headers: CORS });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { labId, studentName, equipment, description } = body;

  if (!labId || !studentName?.trim() || !equipment?.trim() || !description?.trim()) {
    return Response.json({ error: "All report fields are required" }, { status: 400, headers: CORS });
  }

  const report = await prisma.problemReport.create({
    data: {
      labId: Number(labId),
      studentName: studentName.trim(),
      equipment: equipment.trim(),
      description: description.trim(),
    },
    include: { lab: { select: { id: true, name: true } } },
  });

  return Response.json(report, { status: 201, headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}