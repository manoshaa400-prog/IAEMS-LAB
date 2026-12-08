import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-[#1B335B] text-white shadow-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/labs" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="rounded-lg bg-white/15 px-2.5 py-1 text-sm font-bold">IAEMS</span>
          <span>IAEMS LAB</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link href="/labs" className="hover:text-blue-200 transition">Labs</Link>
          <Link href="/labs/new" className="rounded-lg bg-white px-3 py-1.5 text-[#1B335B] hover:bg-blue-50 transition">
            + Add Lab
          </Link>
        </nav>
      </div>
    </header>
  );
}