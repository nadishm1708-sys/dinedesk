import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#101827] text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <p className="text-lg font-black text-white">DineDesk</p>
          <p className="mt-1 text-sm">18 Market Street · hello@dinedesk.example · +1 555 014 2026</p>
        </div>
        <div className="flex gap-5 text-sm font-bold">
          <Link href="/menu" className="hover:text-orange-400">Menu</Link>
          <Link href="/reservations" className="hover:text-orange-400">Reservations</Link>
          <Link href="/login" className="hover:text-orange-400">Staff login</Link>
        </div>
      </div>
    </footer>
  );
}
