import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_VISION_MISSION,
  INITIAL_MPK_MEMBERS,
  INITIAL_OSIS_MEMBERS,
} from "../src/lib/data";

const prisma = new PrismaClient();

async function main() {
  const osisPassword = await bcrypt.hash("aetehriaosis123", 12);
  const mpkPassword = await bcrypt.hash("aetheriampk123", 12);

  await prisma.user.upsert({
    where: { email: "osisaetheria@sch.id" },
    update: { passwordHash: osisPassword },
    create: {
      email: "osisaetheria@sch.id",
      name: "Pengurus OSIS Kabinet Aetheria",
      passwordHash: osisPassword,
      role: Role.OSIS,
      division: "Badan Pengurus Harian OSIS",
    },
  });

  await prisma.user.upsert({
    where: { email: "mpkaetheria@sch.id" },
    update: { passwordHash: mpkPassword },
    create: {
      email: "mpkaetheria@sch.id",
      name: "Pengurus MPK Kabinet Aetheria",
      passwordHash: mpkPassword,
      role: Role.MPK,
      division: "Badan Pengurus Harian MPK",
    },
  });

  for (const org of [Role.OSIS, Role.MPK]) {
    const vm = DEFAULT_VISION_MISSION[org];
    await prisma.organizationVisionMission.upsert({
      where: { org },
      update: {},
      create: {
        org,
        visi: vm.visi,
        misi: vm.misi,
      },
    });
  }

  const existingMembers = await prisma.organizationMember.count();
  if (existingMembers === 0) {
    const allMembers = [...INITIAL_OSIS_MEMBERS, ...INITIAL_MPK_MEMBERS];
    await prisma.organizationMember.createMany({
      data: allMembers.map((m) => ({
        org: m.org === "OSIS" ? Role.OSIS : Role.MPK,
        group: m.group,
        unitCode: m.unitCode,
        unitName: m.unitName,
        isLeader: m.isLeader,
        roleTitle: m.roleTitle,
        fullName: m.fullName,
        photoUrl: m.photoUrl,
        sortOrder: m.sortOrder,
      })),
    });
  }

  console.log("Seed selesai: akun OSIS/MPK, Visi & Misi, Pembina, BPH, dan 6 Departemen siap.");
}

main()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
