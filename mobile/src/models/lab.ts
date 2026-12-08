export type Lab = {
  id: number;
  name: string;
  building: string;
  floor: string;
  roomNumber: string;
  capacity: number;
  status: string;
  description: string;
  createdAt?: string;
};

export type LabInput = Omit<Lab, "id" | "createdAt">;