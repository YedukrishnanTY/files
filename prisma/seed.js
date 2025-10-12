import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const folderIcons = [
    "folder.png",
    "filled.png",
    "downloads.png",
    "documents.png",
    "music.png",
    "pictures.png",
    "videos.png",
    "cloud.png",
    "links.png",
    "favourites.png",
    "green.png",
    "gray.png",
  ];

  for (const name of folderIcons) {
    await prisma.folderIcon.upsert({
      where: { name },
      update: {},
      create: {
        name,
        url: `/icons/folders/${name}`,
      },
    });
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
