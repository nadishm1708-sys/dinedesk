import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { AdminMenu } from "@/components/admin-menu";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  const role = session?.user ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session?.user || role !== "ADMIN") redirect("/login");

  const [
    customers,
    orderCount,
    reservationCount,
    pendingOrders,
    revenue,
    recentOrders,
    recentReservations,
    categories,
    menuItems,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count(),
    prisma.reservation.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
    prisma.order.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { payment: true } }),
    prisma.reservation.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { table: true } }),
    prisma.category.findMany({ orderBy: { position: "asc" } }),
    prisma.menuItem.findMany({ include: { category: true }, orderBy: { name: "asc" } }),
  ]);

  const stats = [
    ["Customers", customers],
    ["Orders", orderCount],
    ["Reservations", reservationCount],
    ["Pending orders", pendingOrders],
    ["Revenue", `$${Number(revenue._sum.amount ?? 0).toFixed(2)} (paid)`],
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Operations</p>
      <h1 className="mt-2 text-4xl font-black">Admin dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-[#e9dfd0] bg-white p-5">
            <p className="text-sm font-bold text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-black text-[#101827]">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#e9dfd0] bg-white p-5">
          <h2 className="text-xl font-black">Recent orders</h2>
          <div className="mt-4 space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex justify-between gap-3 border-b border-[#f1eadf] pb-3 text-sm">
                <div><p className="font-bold">{order.orderNumber}</p><p className="text-slate-500">{order.status}</p></div>
                <p className="font-black">${Number(order.total).toFixed(2)}</p>
              </div>
            ))}
            {recentOrders.length === 0 && <p className="text-sm text-slate-500">No orders yet.</p>}
          </div>
        </section>
        <section className="rounded-3xl border border-[#e9dfd0] bg-white p-5">
          <h2 className="text-xl font-black">Recent reservations</h2>
          <div className="mt-4 space-y-3">
            {recentReservations.map((reservation) => (
              <div key={reservation.id} className="flex justify-between gap-3 border-b border-[#f1eadf] pb-3 text-sm">
                <div><p className="font-bold">{reservation.customerName}</p><p className="text-slate-500">{reservation.table.name} · {reservation.guests} guests</p></div>
                <p className="text-right font-bold">{reservation.status}</p>
              </div>
            ))}
            {recentReservations.length === 0 && <p className="text-sm text-slate-500">No reservations yet.</p>}
          </div>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="text-2xl font-black">Menu management</h2>
        <AdminMenu initialItems={menuItems.map((item) => ({ ...item, price: Number(item.price) }))} categories={categories} />
      </section>
    </div>
  );
}
