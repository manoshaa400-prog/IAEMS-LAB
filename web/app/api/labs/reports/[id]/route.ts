import { CORS } from "@/lib/cors";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  const existing = await prisma.problemReport.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Report not found" }, { status: 404, headers: CORS });
  }

  const body = await request.json();
  const updated = await prisma.problemReport.update({
    where: { id },
    data: { status: body.status ?? existing.status },
  });

  return Response.json(updated, { headers: CORS });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  const existing = await prisma.problemReport.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Report not found" }, { status: 404, headers: CORS });
  }

  await prisma.problemReport.delete({ where: { id } });
  return Response.json({ deleted: id }, { headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}