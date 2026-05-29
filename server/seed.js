import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.user.count();
  if (count === 0) {
    await prisma.user.createMany({
      data: [
        { name: 'Alice Smith', email: 'alice@example.com', role: 'Project Manager', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d' },
        { name: 'Bob Jones', email: 'bob@example.com', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
        { name: 'Charlie Brown', email: 'charlie@example.com', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a04258114e29026702d' },
      ]
    });
    console.log("Database seeded successfully with initial users.");
  } else {
    console.log("Database already seeded with users.");
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
