import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [categories, items] = await Promise.all([
    prisma.category.findMany({ orderBy: { position: "asc" } }),
    prisma.menuItem.findMany({
      where: { available: true },
      include: { category: true },
      orderBy: [{ popular: "desc" }, { name: "asc" }],
    }),
  ]);
  return NextResponse.json({ categories, items });
}
