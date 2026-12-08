import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#142544]/95 text-white backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
        <Link href="/labs" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 font-black text-white shadow">
            IL
          </div>
          <div>
            <p className="text-base font-extrabold leading-none tracking-tight">IAEMS LAB</p>
            <p className="text-[11px] text-blue-200/80">Smart Laboratory System</p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
          <Link href="/labs" className="rounded-lg px-3 py-1.5 text-blue-100 hover:bg-white/10 hover:text-white transition">
            Laboratories
          </Link>
          <Link href="/software" className="rounded-lg px-3 py-1.5 text-blue-100 hover:bg-white/10 hover:text-white transition">
            Software Search
          </Link>
          <Link href="/bookings" className="rounded-lg px-3 py-1.5 text-blue-100 hover:bg-white/10 hover:text-white transition">
            Bookings
          </Link>
          <Link href="/reports" className="rounded-lg px-3 py-1.5 text-blue-100 hover:bg-white/10 hover:text-white transition">
            Reports
          </Link>
          <Link
            href="/labs/new"
            className="ml-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-1.5 text-white shadow-sm hover:from-blue-400 hover:to-indigo-400 transition"
          >
            + Add Lab
          </Link>
        </nav>
      </div>
    </header>
  );
}