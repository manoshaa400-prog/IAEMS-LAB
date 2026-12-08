import { CORS } from "@/lib/cors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const bookings = await prisma.labBooking.findMany({
    orderBy: { createdAt: "desc" },
    include: { lab: { select: { id: true, name: true, building: true, roomNumber: true } } },
  });
  return Response.json(bookings, { headers: CORS });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { labId, studentName, studentCode, date, startTime, endTime } = body;

  if (!labId || !studentName?.trim() || !studentCode?.trim() || !date || !startTime || !endTime) {
    return Response.json({ error: "All booking fields are required" }, { status: 400, headers: CORS });
  }

  if (startTime >= endTime) {
    return Response.json({ error: "End time must be after start time" }, { status: 400, headers: CORS });
  }

  const bookingDate = new Date(date);
  if (isNaN(bookingDate.getTime())) {
    return Response.json({ error: "Invalid date format" }, { status: 400, headers: CORS });
  }

  const result = await prisma.$transaction(async (tx) => {
    const conflict = await tx.labBooking.findFirst({
      where: {
        labId: Number(labId),
        date: bookingDate,
        status: { in: ["Pending", "Approved"] },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      return { conflict: true as const };
    }

    const created = await tx.labBooking.create({
      data: {
        labId: Number(labId),
        studentName: studentName.trim(),
        studentCode: studentCode.trim(),
        date: bookingDate,
        startTime,
        endTime,
      },
      include: { lab: { select: { id: true, name: true } } },
    });

    return { conflict: false as const, booking: created };
  });

  if (result.conflict) {
    return Response.json(
      { error: "Booking conflict: this lab is already booked during that time slot." },
      { status: 409, headers: CORS }
    );
  }

  return Response.json(result.booking, { status: 201, headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}