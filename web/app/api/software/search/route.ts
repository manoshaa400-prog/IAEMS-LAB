import { CORS } from "@/lib/cors";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (!q) {
    const all = await prisma.software.findMany({
      orderBy: { name: "asc" },
      include: { labs: { include: { lab: true } } },
    });
    return Response.json(all, { headers: CORS });
  }

  const results = await prisma.software.findMany({
    where: {
      name: { contains: q, mode: "insensitive" },
    },
    include: {
      labs: { include: { lab: true } },
    },
  });

  return Response.json(results, { headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}