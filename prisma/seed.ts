import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "demo1234";

const CEDAR_V1 = `Project: Cedar Heights (fictional). Entrance facade: limestone. Clubhouse area: 1,200 sqm. Sales gallery opening: 15 March 2027. Apartment mix: 2 and 3 BHK.`;

const CEDAR_V2 = `Project: Cedar Heights (fictional). Entrance facade: terracotta. Clubhouse area: 1,350 sqm. Sales gallery opening: 22 March 2027. Apartment mix: 2 and 3 BHK.`;

const MAPLE_V1 = `Project: Maple Court (fictional). Entrance facade: brick. Clubhouse area: 800 sqm. Sales gallery opening: 10 April 2027.`;

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // Clear in FK-safe order
  await prisma.decision.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.changeItem.deleteMany();
  await prisma.diff.deleteMany();
  await prisma.version.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organisation.deleteMany();

  const alpha = await prisma.organisation.create({
    data: {
      slug: "alpha",
      name: "Alpha Realty",
      brandingPrimary: "#0f766e",
    },
  });

  const beta = await prisma.organisation.create({
    data: {
      slug: "beta",
      name: "Beta Realty",
      brandingPrimary: "#b45309",
    },
  });

  // Alpha users
  const alphaDesigner = await prisma.user.create({
    data: {
      email: "designer@alpha.test",
      name: "Alpha Designer",
      passwordHash: hash,
      role: "DESIGNER",
      orgId: alpha.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "reviewer@alpha.test",
      name: "Alpha Reviewer",
      passwordHash: hash,
      role: "REVIEWER",
      orgId: alpha.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "marketing@alpha.test",
      name: "Alpha Marketing",
      passwordHash: hash,
      role: "MARKETING",
      department: "MARKETING",
      orgId: alpha.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@alpha.test",
      name: "Alpha Admin",
      passwordHash: hash,
      role: "ADMIN",
      orgId: alpha.id,
    },
  });

  // Beta users
  const betaDesigner = await prisma.user.create({
    data: {
      email: "designer@beta.test",
      name: "Beta Designer",
      passwordHash: hash,
      role: "DESIGNER",
      orgId: beta.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "reviewer@beta.test",
      name: "Beta Reviewer",
      passwordHash: hash,
      role: "REVIEWER",
      orgId: beta.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@beta.test",
      name: "Beta Admin",
      passwordHash: hash,
      role: "ADMIN",
      orgId: beta.id,
    },
  });

  // Cedar Heights (Alpha) with v1 + v2
  const cedar = await prisma.project.create({
    data: { orgId: alpha.id, name: "Cedar Heights" },
  });

  await prisma.version.create({
    data: {
      projectId: cedar.id,
      versionNumber: 1,
      filename: "cedar_heights_v1.txt",
      mimeType: "text/plain",
      content: CEDAR_V1,
      uploadedById: alphaDesigner.id,
    },
  });

  await prisma.version.create({
    data: {
      projectId: cedar.id,
      versionNumber: 2,
      filename: "cedar_heights_v2.txt",
      mimeType: "text/plain",
      content: CEDAR_V2,
      uploadedById: alphaDesigner.id,
    },
  });

  // Maple Court (Beta) with v1
  const maple = await prisma.project.create({
    data: { orgId: beta.id, name: "Maple Court" },
  });

  await prisma.version.create({
    data: {
      projectId: maple.id,
      versionNumber: 1,
      filename: "maple_court_v1.txt",
      mimeType: "text/plain",
      content: MAPLE_V1,
      uploadedById: betaDesigner.id,
    },
  });

  console.log("Seed complete.");
  console.log("Demo password for all accounts:", DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
