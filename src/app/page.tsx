import Link from "next/link";
import { ArrowRight, CalendarDays, ChefHat, Clock3 } from "lucide-react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  let featured: Awaited<ReturnType<typeof prisma.menuItem.findMany>> = [];
  try {
    featured = await prisma.menuItem.findMany({
      where: { available: true, featured: true },
      include: { category: true },
      take: 3,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    // The branded interface remains available until DATABASE_URL is configured.
  }

  return (
    <>
      <section className="overflow-hidden bg-[#101827] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
          <div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-orange-400">Seasonal kitchen · 18 Market Street</p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.04] sm:text-6xl">
              Good food.<br /><span className="text-orange-400">Great evenings.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Seasonal plates, thoughtful hospitality, and effortless ordering from the table or from home.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 font-bold hover:bg-orange-400">
                Explore menu <ArrowRight size={18} />
              </Link>
              <Link href="/reservations" className="rounded-full border border-white/20 px-6 py-3 font-bold hover:bg-white/10">
                Reserve a table
              </Link>
            </div>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-[520px] overflow-hidden rounded-[2rem] border border-white/10">
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0"
              alt="DineDesk restaurant dining room"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-5 left-5 rounded-2xl bg-white px-5 py-4 text-[#101827] shadow-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">Open today</p>
              <p className="mt-1 font-bold">11:00 AM — 11:00 PM</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Guest favorites</p>
            <h2 className="mt-2 text-3xl font-black text-[#101827]">From our kitchen</h2>
          </div>
          <Link href="/menu" className="hidden text-sm font-bold text-[#101827] underline decoration-orange-400 underline-offset-4 sm:block">
            View full menu
          </Link>
        </div>
        {featured.length ? (
          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-3xl border border-[#e9dfd0] bg-white">
                <img src={item.imageUrl ?? "https://images.unsplash.com/photo-1547592180-85f173990554"} alt={item.name} className="h-56 w-full object-cover" />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold">{item.name}</h3>
                    <span className="font-black text-orange-600">${Number(item.price).toFixed(2)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#d9cbb6] p-10 text-center text-slate-500">
            Connect PostgreSQL and run the seed script to populate featured dishes.
          </div>
        )}
      </section>

      <section className="border-y border-[#e9dfd0] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3 lg:px-8">
          {[
            [ChefHat, "Seasonal ingredients", "Fresh produce and carefully sourced proteins."],
            [Clock3, "Fast, clear service", "Track every order from kitchen to table."],
            [CalendarDays, "Easy reservations", "Choose your table and party size in minutes."],
          ].map(([Icon, title, text]) => (
            <div key={String(title)} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-bold">{String(title)}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">{String(text)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
