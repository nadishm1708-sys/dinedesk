import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";

export async function Navbar() {
  const session = await auth();
  const role = session?.user ? (session.user as typeof session.user & { role?: string }).role : undefined;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e9dfd0]/80 bg-[#fbf7ef]/95 backdrop-blur">
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-[#101827]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white">
            <UtensilsCrossed size={19} />
          </span>
          DineDesk
        </Link>
        <div className="hidden items-center gap-7 text-sm font-bold md:flex">
          <Link href="/menu" className="hover:text-orange-600">Menu</Link>
          <Link href="/reservations" className="hover:text-orange-600">Reservations</Link>
          {role === "ADMIN" && <Link href="/admin" className="hover:text-orange-600">Admin</Link>}
          {role === "KITCHEN_STAFF" && <Link href="/kitchen" className="hover:text-orange-600">Kitchen</Link>}
          {session?.user ? (
            <>
              <Link href="/orders" className="hover:text-orange-600">My orders</Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-orange-600">Sign in</Link>
              <Link href="/register" className="rounded-full bg-[#101827] px-5 py-2.5 text-white hover:bg-orange-600">Create account</Link>
            </>
          )}
        </div>
        <Link href="/menu" className="rounded-full bg-[#101827] px-4 py-2 text-sm font-bold text-white md:hidden">Menu</Link>
      </nav>
    </header>
  );
}
