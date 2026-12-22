import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = await context.params;
  const reservation = await prisma.reservation.findFirst({
    where: { id, userId },
  });
  if (!reservation) {
    return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
  }

  const body = await request.json();
  if (body.status !== "CANCELLED") {
    return NextResponse.json({ error: "Only cancellation is supported." }, { status: 400 });
  }

  const updated = await prisma.reservation.update({
    where: { id },
    data: { status: "CANCELLED" },
  });
  return NextResponse.json({ reservation: updated });
}
