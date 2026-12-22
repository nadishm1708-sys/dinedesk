import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const tables = await prisma.restaurantTable.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ tables });
}
