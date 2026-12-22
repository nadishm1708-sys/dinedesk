import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function requireAdmin() {
  const session = await auth();
  const role = session?.user ? (session.user as typeof session.user & { role?: string }).role : undefined;
  return session?.user && role === "ADMIN" ? session : null;
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const body = await request.json();
  if (!body.name || !body.categoryId || typeof body.price !== "number") {
    return NextResponse.json({ error: "Name, category and price are required." }, { status: 400 });
  }
  const slug = `${body.name.toLowerCase().replace(/[^a-z0-Z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
  const item = await prisma.menuItem.create({
    data: {
      name: body.name,
      slug,
      description: body.description ?? "",
      price: body.price,
      imageUrl: body.imageUrl || null,
      categoryId: body.categoryId,
      available: body.available !== false,
      popular: Boolean(body.popular),
      featured: Boolean(body.featured),
    },
  });
  return NextResponse.json({ item }, { status: 201 });
}
