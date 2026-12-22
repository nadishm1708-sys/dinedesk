import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { reservationSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const userId = session.user.id;

  const reservations = await prisma.reservation.findMany({
    where: { userId },
    include: { table: true },
    orderBy: { startTime: "desc" },
  });
  return NextResponse.json({ reservations });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const userId = session.user.id;

  const parsed = reservationSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reservation data.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const startTime = new Date(`${parsed.data.date}T${parsed.data.time}:00`);
  if (Number.isNaN(startTime.getTime()) || startTime <= new Date()) {
    return NextResponse.json({ error: "Choose a future reservation date and time." }, { status: 400 });
  }
  const endTime = new Date(startTime.getTime() + parsed.data.durationMinutes * 60_000);

  try {
    const reservation = await prisma.$transaction(async (tx) => {
      const table = await tx.restaurantTable.findUnique({
        where: { id: parsed.data.tableId },
      });
      if (!table?.active || table.capacity < parsed.data.guests) {
        throw new Error("The selected table is unavailable for this party size.");
      }

      const conflict = await tx.reservation.findFirst({
        where: {
          tableId: parsed.data.tableId,
          status: { in: ["PENDING", "CONFIRMED"] },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      if (conflict) {
        throw new Error("This table is already reserved during the selected time.");
      }

      return tx.reservation.create({
        data: {
          userId,
          tableId: parsed.data.tableId,
          customerName: parsed.data.customerName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          date: new Date(`${parsed.data.date}T00:00:00`),
          startTime,
          endTime,
          guests: parsed.data.guests,
          specialRequests: parsed.data.specialRequests,
          status: "CONFIRMED",
        },
        include: { table: true },
      });
    }, { isolationLevel: "Serializable" });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create reservation.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
