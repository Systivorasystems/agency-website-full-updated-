// Creates the first admin and default site settings. Safe to run more than once:
// it never overwrites an existing admin's password or edited settings.
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = String(process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD ?? "");
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password))
    throw new Error("ADMIN_PASSWORD needs 8+ characters with an uppercase letter, a lowercase letter and a number.");

  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists. Password left unchanged.`);
  } else {
    const rounds = Math.min(Math.max(Number(process.env.BCRYPT_SALT_ROUNDS) || 12, 10), 15);
    await prisma.admin.create({
      data: {
        email,
        name: process.env.ADMIN_NAME?.trim() || "Systivora Admin",
        passwordHash: await bcrypt.hash(password, rounds),
      },
    });
    console.log(`Created admin ${email}.`);
  }

  await prisma.settings.upsert({
    where: { key: "main" },
    update: {},
    create: {
      key: "main",
      companyName: "Systivora Systems",
      tagline: "Innovative Tech Solutions",
      contactEmail: "systivorasystems@gmail.com",
      phone: "+92 317 0939872",
      whatsapp: "923170939872",
      reach: "Worldwide · Remote Agency",
      reachNote: "Serving clients across every time zone",
      businessHours: "Mon – Sat, 9:00 AM – 6:00 PM",
      socialLinks: {},
      stats: {},
    },
  });
  console.log("Default settings are in place. Add services, projects and posts from /admin.");
}

main()
  .catch((error) => {
    console.error(error.message ?? error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
