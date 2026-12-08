"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteLabButton({ id }: { id: number }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);

  async function remove() {
    if (!sure) return setSure(true);
    const res = await fetch(`/api/labs/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/labs");
      router.refresh();
    }
  }

  return (
    <button
      onClick={remove}
      className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 transition cursor-pointer"
    >
      {sure ? "Click again to confirm delete" : "Delete Lab"}
    </button>
  );
}