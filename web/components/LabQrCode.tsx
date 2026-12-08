"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export default function LabQrCode({ labId, labName }: { labId: number; labName: string }) {
  const [qrUrl, setQrUrl] = useState("");
  const targetUrl = `https://iaems-lab.vercel.app/labs/${labId}`;

  useEffect(() => {
    QRCode.toDataURL(targetUrl, { width: 200, margin: 2 }).then(setQrUrl);
  }, [targetUrl]);

  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        Smart Lab QR Access
      </p>
      {qrUrl ? (
        <img src={qrUrl} alt={`QR for ${labName}`} className="h-40 w-40 rounded-lg border bg-white p-1" />
      ) : (
        <div className="flex h-40 w-40 items-center justify-center text-sm text-slate-400">
          Generating QR…
        </div>
      )}
      <p className="mt-2 text-xs text-slate-500">Scan to open {labName} live details</p>
      {qrUrl && (
        <a
          href={qrUrl}
          download={`IAEMS-${labName.replace(/\s+/g, "-")}-QR.png`}
          className="mt-2 text-xs font-semibold text-[#1B335B] underline hover:text-blue-700"
        >
          Download QR for Print
        </a>
      )}
    </div>
  );
}