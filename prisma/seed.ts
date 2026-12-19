import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(pw: string): string {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

async function main() {
  console.log("Seeding Faceback PostgreSQL database...");

  const siddhi = await prisma.user.upsert({
    where: { email: "siddhinath@faceback.dev" },
    update: {},
    create: {
      firstName: "Siddhinath",
      lastName: "Chakraborty",
      email: "siddhinath@faceback.dev",
      passwordHash: hashPassword("Faceback@2026"),
      gender: "MALE",
      dateOfBirth: new Date("2003-08-14"),
      defaultPostAudience: "PUBLIC",
      profile: {
        create: {
          username: "siddhinath",
          displayName: "Siddhinath Chakraborty",
          avatarUrl: "/images/siddhi-avatar.jpg",
          coverUrl:
            "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
          bio: "B.Tech CSE (AI & ML) • Architecting full-stack web apps & intelligent systems.",
          pronouns: "he/him",
          workplace: "Faceback Labs",
          roleTitle: "Principal AI & Full-Stack Engineer",
          education: "B.Tech in CSE (AI & ML)",
          currentCity: "Kolkata, India",
          hometown: "West Bengal, India",
          relationship: "Single",
          website: "https://github.com/siddhi7921",
          hobbies: ["AI Agents", "Next.js", "Photography", "Chess"],
          travelPlans: ["Bengaluru", "Tokyo", "Zurich"],
          favoriteQuotes: "Ship clean architecture, iterate fast.",
          featuredPhotos: [
            "/images/siddhi-avatar.jpg",
            "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
          ],
        },
      },
    },
  });

  const aanya = await prisma.user.upsert({
    where: { email: "aanya@faceback.dev" },
    update: {},
    create: {
      firstName: "Aanya",
      lastName: "Sen",
      email: "aanya@faceback.dev",
      passwordHash: hashPassword("Faceback@2026"),
      gender: "FEMALE",
      dateOfBirth: new Date("2002-12-18"),
      profile: {
        create: {
          username: "aanya.sen",
          displayName: "Aanya Sen",
          avatarUrl:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
          coverUrl:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
          bio: "Product Designer crafting accessible interfaces & motion systems.",
          pronouns: "she/her",
          workplace: "PixelCraft Studio",
          roleTitle: "Senior Product Designer",
          currentCity: "Bengaluru, India",
        },
      },
    },
  });

  const rohan = await prisma.user.upsert({
    where: { email: "rohan@faceback.dev" },
    update: {},
    create: {
      firstName: "Rohan",
      lastName: "Verma",
      email: "rohan@faceback.dev",
      passwordHash: hashPassword("Faceback@2026"),
      gender: "MALE",
      profile: {
        create: {
          username: "rohan.verma",
          displayName: "Rohan Verma",
          avatarUrl:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
          bio: "Distributed systems & PostgreSQL performance enthusiast.",
          workplace: "CloudScale Systems",
          currentCity: "Hyderabad, India",
        },
      },
    },
  });

  await prisma.friendship.upsert({
    where: {
      requesterId_addresseeId: { requesterId: siddhi.id, addresseeId: aanya.id },
    },
    update: { status: "ACCEPTED", tier: "CLOSE_FRIEND", isFavorite: true },
    create: {
      requesterId: siddhi.id,
      addresseeId: aanya.id,
      status: "ACCEPTED",
      tier: "CLOSE_FRIEND",
      isFavorite: true,
    },
  });

  await prisma.friendship.upsert({
    where: {
      requesterId_addresseeId: { requesterId: rohan.id, addresseeId: siddhi.id },
    },
    update: { status: "PENDING" },
    create: {
      requesterId: rohan.id,
      addresseeId: siddhi.id,
      status: "PENDING",
    },
  });

  await prisma.post.create({
    data: {
      authorId: siddhi.id,
      content:
        "Just launched Faceback 2.0 on Next.js App Router, Prisma PostgreSQL, and Tailwind CSS — complete with 7 reactions, Stories, Messenger dock, Reels, Groups, Pages & Marketplace!",
      audience: "PUBLIC",
      feelingActivity: "celebrating Launch Day",
      checkInLocation: "Kolkata, India",
      media: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
            mediaType: "IMAGE",
            caption: "Clean TypeScript architecture",
            sortOrder: 0,
          },
          {
            url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
            mediaType: "IMAGE",
            caption: "Realtime UI iteration",
            sortOrder: 1,
          },
        ],
      },
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
