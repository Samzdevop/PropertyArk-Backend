
import prisma from "../prisma";
import Logger from "../config/logger";

const OLD_EMAIL = "admin@property.com";
const NEW_EMAIL = "admin@propertyark.ng";

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: NEW_EMAIL } });
  if (existing) {
    Logger.warn(`User with ${NEW_EMAIL} already exists (id: ${existing.id}). Skipping.`);
    return;
  }

  const oldUser = await prisma.user.findUnique({ where: { email: OLD_EMAIL } });
  if (!oldUser) {
    Logger.warn(`No user found with ${OLD_EMAIL}. Nothing to update.`);
    return;
  }

  const updated = await prisma.user.update({
    where: { email: OLD_EMAIL },
    data: { email: NEW_EMAIL },
  });

  Logger.info(`✅ Updated admin email: ${OLD_EMAIL} → ${NEW_EMAIL} (user id: ${updated.id})`);
}

main()
  .catch((e) => {
    Logger.error("❌ Script failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });