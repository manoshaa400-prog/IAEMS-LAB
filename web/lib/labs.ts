import { prisma } from "@/lib/prisma";

export type LabInput = {
  name: string;
  building: string;
  floor: string;
  roomNumber: string;
  capacity: number;
  status?: string;
  description: string;
};

export function getLabs() {
  return prisma.lab.findMany({
    orderBy: { id: "asc" },
    include: {
      software: { include: { software: true } },
    },
  });
}

export async function getLabById(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.lab.findUnique({
    where: { id },
    include: {
      software: { include: { software: true } },
      bookings: true,
      reports: true,
    },
  });
}

export function createLab(data: LabInput) {
  return prisma.lab.create({
    data: {
      name: data.name,
      building: data.building,
      floor: data.floor,
      roomNumber: data.roomNumber,
      capacity: Number(data.capacity),
      status: data.status || "Available",
      description: data.description,
    },
  });
}

export function updateLab(id: number, data: LabInput) {
  return prisma.lab.update({
    where: { id },
    data: {
      name: data.name,
      building: data.building,
      floor: data.floor,
      roomNumber: data.roomNumber,
      capacity: Number(data.capacity),
      status: data.status || "Available",
      description: data.description,
    },
  });
}

export function deleteLab(id: number) {
  return prisma.lab.delete({ where: { id } });
}

export function checkLab(body: Partial<LabInput>): string {
  if (!body.name || body.name.trim().length < 2) return "Lab name is required";
  if (!body.building || body.building.trim() === "") return "Building is required";
  if (!body.floor || body.floor.trim() === "") return "Floor is required";
  if (!body.roomNumber || body.roomNumber.trim() === "") return "Room number is required";
  if (!body.capacity || isNaN(Number(body.capacity)) || Number(body.capacity) <= 0) {
    return "Capacity must be a positive number";
  }
  return "";
}