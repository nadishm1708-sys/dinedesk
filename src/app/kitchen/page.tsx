import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { KitchenOrders } from "@/components/kitchen-orders";

export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  const session = await auth();
  const role = session?.user ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session?.user || (role !== "KITCHEN_STAFF" && role !== "ADMIN")) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY"] } },
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Service control</p>
      <h1 className="mt-2 text-4xl font-black">Kitchen</h1>
      <KitchenOrders initialOrders={orders} />
    </div>
  );
}
