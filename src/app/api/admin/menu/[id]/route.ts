import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function requireAdmin() {
  const session = await auth();
  const role = session?.user ? (session.user as typeof session.user & { role?: string }).role : undefined;
  return session?.user && role === "ADMIN" ? session : null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await context.params;
  const body = await request.json();
  const item = await prisma.menuItem.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      price: body.price,
      imageUrl: body.imageUrl || null,
      categoryId: body.categoryId,
      available: body.available,
      popular: body.popular,
      featured: body.featured,
    },
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await context.params;
  try {
    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "The item is in an existing order and cannot be deleted." }, { status: 409 });
  }
}
