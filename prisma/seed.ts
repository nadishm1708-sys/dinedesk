import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured");

const adapter = new PrismaMariaDb(connectionString);
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.restaurant.upsert({
    where: { id: "dinedesk-main" },
    update: {},
    create: {
      id: "dinedesk-main",
      name: "DineDesk",
      description: "Modern neighborhood dining with seasonal ingredients.",
      address: "18 Market Street",
      phone: "+1 555 014 2026",
      email: "hello@dinedesk.example",
      openingTime: "11:00",
      closingTime: "23:00",
    },
  });

  const categories = [
    ["starters", "Starters"],
    ["mains", "Mains"],
    ["pasta", "Pasta"],
    ["desserts", "Desserts"],
    ["drinks", "Drinks"],
  ] as const;

  for (const [slug, name] of categories) {
    await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { slug, name },
    });
  }

  const menuItems = [
    ["truffle-mushroom-crostini", "Truffle Mushroom Crostini", "starters", "Roasted mushrooms, whipped ricotta, herbs", 12.5, true, true, "https://images.unsplash.com/photo-1547592180-85f173990554"],
    ["burrata-heirloom-tomato", "Burrata & Heirloom Tomato", "starters", "Creamy burrata, basil, aged balsamic", 14.5, true, false, "https://images.unsplash.com/photo-1625944525533-473f1a3d54e7"],
    ["chargrilled-ribeye", "Chargrilled Ribeye", "mains", "Grass-fed beef, peppercorn jus, crispy potatoes", 32, true, true, "https://images.unsplash.com/photo-1546964124-0cce460f38ef"],
    ["pan-seared-salmon", "Pan-Seared Salmon", "mains", "Lemon beurre blanc, seasonal greens", 28, true, true, "https://images.unsplash.com/photo-1467003909585-2f8a72700288"],
    ["wild-mushroom-pappardelle", "Wild Mushroom Pappardelle", "pasta", "Fresh pasta, parmesan, rosemary", 24, true, false, "https://images.unsplash.com/photo-1473093295043-cdd812d0e601"],
    ["classic-tiramisu", "Classic Tiramisu", "desserts", "Espresso, mascarpone, cocoa", 10, true, true, "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9"],
    ["house-citrus-soda", "House Citrus Soda", "drinks", "Fresh citrus, soda, mint", 6.5, true, false, "https://images.unsplash.com/photo-1544145945-f90425340c7e"],
  ] as const;

  for (const [slug, name, categorySlug, description, price, popular, featured, imageUrl] of menuItems) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: categorySlug } });
    await prisma.menuItem.upsert({
      where: { slug },
      update: { name, description, price, popular, featured, imageUrl, categoryId: category.id },
      create: { slug, name, description, price, popular, featured, imageUrl, categoryId: category.id },
    });
  }

  for (let index = 1; index <= 8; index++) {
    await prisma.restaurantTable.upsert({
      where: { name: `Table ${index}` },
      update: {},
      create: {
        name: `Table ${index}`,
        capacity: index <= 2 ? 2 : index <= 6 ? 4 : 6,
        location: index <= 4 ? "Dining room" : "Window",
      },
    });
  }

  const adminEmail = process.env.ADMIN_SEED_EMAIL;
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: UserRole.ADMIN, passwordHash },
      create: {
        name: process.env.ADMIN_SEED_NAME ?? "DineDesk Administrator",
        email: adminEmail,
        passwordHash,
        role: UserRole.ADMIN,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
