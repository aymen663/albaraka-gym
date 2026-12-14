import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const deletedMembers = await prisma.member.deleteMany();
  const deletedInquiries = await prisma.inquiry.deleteMany();
  const remaining = await prisma.member.count();

  console.log(
    `Cleared database: deleted ${deletedMembers.count} members and ${deletedInquiries.count} inquiries. Remaining members: ${remaining}.`
  );
}

main()
  .catch((err) => {
    console.error("Clear error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
