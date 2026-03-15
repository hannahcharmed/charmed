import { PrismaClient, UserRole, Platform } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import path from "path";

const adapter = new PrismaLibSql({ url: "file:" + path.join(__dirname, "../dev.db") });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@charmedcollective.com" },
    update: {},
    create: {
      email: "admin@charmedcollective.com",
      name: "Agency Admin",
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  // Create account manager
  const amPassword = await bcrypt.hash("manager123", 10);
  const accountManager = await prisma.user.upsert({
    where: { email: "manager@charmedcollective.com" },
    update: {},
    create: {
      email: "manager@charmedcollective.com",
      name: "Sarah Mitchell",
      password: amPassword,
      role: UserRole.ACCOUNT_MANAGER,
    },
  });

  // Create chat lead
  const clPassword = await bcrypt.hash("chatlead123", 10);
  const chatLead = await prisma.user.upsert({
    where: { email: "chatlead@charmedcollective.com" },
    update: {},
    create: {
      email: "chatlead@charmedcollective.com",
      name: "Mike Torres",
      password: clPassword,
      role: UserRole.CHAT_LEAD,
    },
  });

  // Create chatter
  const chatterPassword = await bcrypt.hash("chatter123", 10);
  const chatter = await prisma.user.upsert({
    where: { email: "chatter@charmedcollective.com" },
    update: {},
    create: {
      email: "chatter@charmedcollective.com",
      name: "Alex Rivera",
      password: chatterPassword,
      role: UserRole.CHATTER,
    },
  });

  // Create sample creators
  const creator1 = await prisma.creator.upsert({
    where: { id: "creator-1" },
    update: {},
    create: {
      id: "creator-1",
      name: "Luna Rose",
      handle: "@lunarose",
      email: "luna@example.com",
      isActive: true,
      platforms: JSON.stringify([Platform.TIKTOK, Platform.INSTAGRAM, Platform.PASSES]),
      bio: "Lifestyle & fashion creator",
    },
  });

  const creator2 = await prisma.creator.upsert({
    where: { id: "creator-2" },
    update: {},
    create: {
      id: "creator-2",
      name: "Jade Storm",
      handle: "@jadestorm",
      email: "jade@example.com",
      isActive: true,
      platforms: JSON.stringify([Platform.TIKTOK, Platform.SNAPCHAT, Platform.FANFIX]),
      bio: "Fitness & wellness creator",
    },
  });

  // Create creator user linked to creator1
  const creatorPassword = await bcrypt.hash("creator123", 10);
  await prisma.user.upsert({
    where: { email: "luna@example.com" },
    update: {},
    create: {
      email: "luna@example.com",
      name: "Luna Rose",
      password: creatorPassword,
      role: UserRole.CREATOR,
      creatorId: creator1.id,
    },
  });

  // Assign account manager to creators
  await prisma.creatorAssignment.upsert({
    where: { creatorId_userId: { creatorId: creator1.id, userId: accountManager.id } },
    update: {},
    create: {
      creatorId: creator1.id,
      userId: accountManager.id,
      role: UserRole.ACCOUNT_MANAGER,
    },
  });

  await prisma.creatorAssignment.upsert({
    where: { creatorId_userId: { creatorId: creator2.id, userId: accountManager.id } },
    update: {},
    create: {
      creatorId: creator2.id,
      userId: accountManager.id,
      role: UserRole.ACCOUNT_MANAGER,
    },
  });

  // Seed TTK entries
  const ttkEntries = [
    {
      creatorId: creator1.id,
      category: "Tone & Personality",
      title: "Brand Voice",
      content: "Luna is playful, flirty, and relatable. She uses casual language with lots of emojis. Never sound corporate or scripted.",
    },
    {
      creatorId: creator1.id,
      category: "Messaging Boundaries",
      title: "Topics to Avoid",
      content: "Do not discuss personal relationships, home location, or family. Redirect any inappropriate personal questions politely.",
    },
    {
      creatorId: creator1.id,
      category: "Content Preferences",
      title: "Preferred Content Themes",
      content: "Fashion hauls, GRWM (Get Ready With Me), lifestyle vlogs, travel content, and fitness motivation.",
    },
    {
      creatorId: creator1.id,
      category: "Audience Insights",
      title: "Core Audience",
      content: "Primarily 18-28 year old females. Very responsive to fashion and beauty content. High engagement on TikTok videos under 30 seconds.",
    },
    {
      creatorId: creator2.id,
      category: "Tone & Personality",
      title: "Brand Voice",
      content: "Jade is motivational, energetic, and empowering. She focuses on fitness journeys and wellness. Speak with confidence and positivity.",
    },
    {
      creatorId: creator2.id,
      category: "Content Preferences",
      title: "Preferred Content Themes",
      content: "Workout routines, meal prep, wellness tips, body positivity, transformation stories.",
    },
  ];

  for (const ttk of ttkEntries) {
    await prisma.creatorTTK.create({ data: ttk });
  }

  // Seed revenue entries
  const today = new Date();
  const revenueData = [
    { creatorId: creator1.id, platform: Platform.PASSES, amount: 1240, category: "Subscriptions", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 0) },
    { creatorId: creator1.id, platform: Platform.PASSES, amount: 380, category: "PPV", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 0) },
    { creatorId: creator1.id, platform: Platform.PASSES, amount: 195, category: "Tips", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 0) },
    { creatorId: creator1.id, platform: Platform.PASSES, amount: 1100, category: "Subscriptions", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1) },
    { creatorId: creator1.id, platform: Platform.PASSES, amount: 420, category: "PPV", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1) },
    { creatorId: creator1.id, platform: Platform.SNAPCHAT, amount: 3200, category: "Snapchat Revenue", date: new Date(today.getFullYear(), today.getMonth(), 1) },
    { creatorId: creator1.id, platform: Platform.INSTAGRAM, amount: 2500, category: "Brand Deal", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5) },
    { creatorId: creator2.id, platform: Platform.FANFIX, amount: 890, category: "Subscriptions", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 0) },
    { creatorId: creator2.id, platform: Platform.FANFIX, amount: 210, category: "PPV", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 0) },
    { creatorId: creator2.id, platform: Platform.SNAPCHAT, amount: 2100, category: "Snapchat Revenue", date: new Date(today.getFullYear(), today.getMonth(), 1) },
    { creatorId: creator2.id, platform: Platform.TIKTOK, amount: 1800, category: "Brand Deal", date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10) },
  ];

  for (const entry of revenueData) {
    await prisma.revenueEntry.create({ data: entry });
  }

  // Seed content posts
  const contentPosts = [
    {
      creatorId: creator1.id,
      platform: Platform.TIKTOK,
      contentType: "TikTok",
      title: "GRWM Morning Routine",
      caption: "My morning routine that changed everything ✨ #grwm #morningroutine #lifestyle",
      status: "SCHEDULED" as const,
      scheduledAt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 10, 0),
    },
    {
      creatorId: creator1.id,
      platform: Platform.INSTAGRAM,
      contentType: "Reel",
      title: "Spring Fashion Haul",
      caption: "Spring 2024 fashion picks from my fave brands 🌸",
      status: "DRAFT" as const,
    },
    {
      creatorId: creator1.id,
      platform: Platform.TIKTOK,
      contentType: "TikTok",
      title: "Viral Sound Dance",
      caption: "",
      status: "POSTED" as const,
      postedAt: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
      likes: 45200,
      views: 312000,
      comments: 1840,
      shares: 8900,
    },
    {
      creatorId: creator2.id,
      platform: Platform.TIKTOK,
      contentType: "TikTok",
      title: "5-Minute Ab Workout",
      caption: "No equipment needed 💪 #fitness #workout #abs",
      status: "SCHEDULED" as const,
      scheduledAt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 12, 0),
    },
  ];

  for (const post of contentPosts) {
    await prisma.contentPost.create({ data: post });
  }

  // Seed brand deals
  await prisma.brandDeal.create({
    data: {
      creatorId: creator1.id,
      managedById: accountManager.id,
      brand: "FashionNova",
      campaignName: "Spring 2024 Collection",
      platform: Platform.INSTAGRAM,
      status: "ACTIVE",
      dealValue: 3500,
      paidAmount: 1750,
      startDate: new Date(today.getFullYear(), today.getMonth(), 1),
      endDate: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      deliverables: "2 Reels, 4 Stories, 1 TikTok",
    },
  });

  await prisma.brandDeal.create({
    data: {
      creatorId: creator2.id,
      managedById: accountManager.id,
      brand: "GymShark",
      campaignName: "New Year Campaign",
      platform: Platform.TIKTOK,
      status: "COMPLETED",
      dealValue: 2000,
      paidAmount: 2000,
      deliverables: "3 TikToks featuring new collection",
    },
  });

  // Seed messaging logs
  await prisma.messagingLog.create({
    data: {
      creatorId: creator1.id,
      chatterId: chatter.id,
      platform: Platform.PASSES,
      messageType: "MASS_MESSAGE",
      subject: "New exclusive content alert",
      revenue: 540,
      sentAt: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
    },
  });

  await prisma.messagingLog.create({
    data: {
      creatorId: creator1.id,
      chatterId: chatter.id,
      platform: Platform.PASSES,
      messageType: "PPV_OFFER",
      subject: "Special PPV bundle $15",
      revenue: 285,
      sentAt: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    },
  });

  // Seed evergreen content
  await prisma.evergreenContent.create({
    data: {
      creatorId: creator1.id,
      platform: Platform.TIKTOK,
      title: "GRWM Formula",
      description: "Get Ready With Me format consistently outperforms other content types. Use mirror shots, trending sounds, and outfit reveals.",
      contentType: "TikTok",
      tags: JSON.stringify(["grwm", "lifestyle", "fashion"]),
      metrics: JSON.stringify({ avg_views: 280000, avg_likes: 42000, engagement_rate: 15.2 }),
    },
  });

  console.log("✅ Database seeded successfully");
  console.log("\nTest accounts:");
  console.log("  Admin:           admin@charmedcollective.com / admin123");
  console.log("  Account Manager: manager@charmedcollective.com / manager123");
  console.log("  Chat Lead:       chatlead@charmedcollective.com / chatlead123");
  console.log("  Chatter:         chatter@charmedcollective.com / chatter123");
  console.log("  Creator (Luna):  luna@example.com / creator123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
