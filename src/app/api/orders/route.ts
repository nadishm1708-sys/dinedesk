import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { checkoutSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const userId = session.user.id;

  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true, payment: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const userId = session.user.id;

  const parsed = checkoutSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid checkout data.", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const ids = parsed.data.items.map((item) => item.menuItemId);
      const menuItems = await tx.menuItem.findMany({
        where: { id: { in: ids }, available: true },
      });
      if (menuItems.length !== ids.length) {
        throw new Error("One or more menu items are unavailable.");
      }

      const itemMap = new Map(menuItems.map((item) => [item.id, item]));
      let subtotal = new Prisma.Decimal(0);
      const orderItems = parsed.data.items.map((item) => {
        const menuItem = itemMap.get(item.menuItemId)!;
        const unitPrice = menuItem.price;
        subtotal = subtotal.plus(unitPrice.times(item.quantity));
        return {
          menuItemId: menuItem.id,
          name: menuItem.name,
          quantity: item.quantity,
          unitPrice,
        };
      });

      const tax = subtotal.times(new Prisma.Decimal("0.08"));
      const total = subtotal.plus(tax);
      const orderNumber = `DD-${Date.now().toString(36).toUpperCase()}`;
      return tx.order.create({
        data: {
          orderNumber,
          userId,
          subtotal,
          tax,
          total,
          specialInstructions: parsed.data.specialInstructions,
          items: { create: orderItems },
          payment: {
            create: {
              amount: total,
              method: parsed.data.paymentMethod,
              status: parsed.data.paymentMethod === "CASH" ? "PENDING" : "PAID",
              transactionRef:
                parsed.data.paymentMethod === "CASH"
                  ? null
                  : `TEST-${crypto.randomUUID()}`,
            },
          },
        },
        include: { items: true, payment: true },
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to place order." }, { status: 500 });
  }
}
