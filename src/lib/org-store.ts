import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_VISION_MISSION,
  INITIAL_MPK_MEMBERS,
  INITIAL_OSIS_MEMBERS,
  type MemberGroup,
  type MemberRecord,
  type OrgRole,
  type VisionMissionRecord,
} from "@/lib/data";

const globalOrgMemory = globalThis as unknown as {
  aetheriaMembers?: MemberRecord[];
  aetheriaVisionMission?: Record<OrgRole, VisionMissionRecord>;
};

function getMemoryMembers(): MemberRecord[] {
  if (!globalOrgMemory.aetheriaMembers) {
    globalOrgMemory.aetheriaMembers = [
      ...INITIAL_OSIS_MEMBERS.map((m) => ({ ...m })),
      ...INITIAL_MPK_MEMBERS.map((m) => ({ ...m })),
    ];
  }
  return globalOrgMemory.aetheriaMembers;
}

function getMemoryVisionMission(): Record<OrgRole, VisionMissionRecord> {
  if (!globalOrgMemory.aetheriaVisionMission) {
    globalOrgMemory.aetheriaVisionMission = {
      OSIS: { ...DEFAULT_VISION_MISSION.OSIS, misi: [...DEFAULT_VISION_MISSION.OSIS.misi] },
      MPK: { ...DEFAULT_VISION_MISSION.MPK, misi: [...DEFAULT_VISION_MISSION.MPK.misi] },
    };
  }
  return globalOrgMemory.aetheriaVisionMission;
}

const getCachedOrgStructure = unstable_cache(
  async (
    org: OrgRole
  ): Promise<{
    members: MemberRecord[];
    visionMission: VisionMissionRecord;
    storageMode: "postgres" | "memory";
  }> => {
    try {
      const [dbMembers, dbVm] = await Promise.all([
        prisma.organizationMember.findMany({
          where: { org },
          orderBy: [{ group: "asc" }, { sortOrder: "asc" }],
        }),
        prisma.organizationVisionMission.findUnique({
          where: { org },
        }),
      ]);

      const fallbackMembers =
        org === "OSIS" ? INITIAL_OSIS_MEMBERS : INITIAL_MPK_MEMBERS;
      const members: MemberRecord[] =
        dbMembers.length > 0
          ? dbMembers.map((m) => ({
              id: m.id,
              org: m.org as OrgRole,
              group: m.group as MemberGroup,
              unitCode: m.unitCode,
              unitName: m.unitName,
              isLeader: m.isLeader,
              roleTitle: m.roleTitle,
              fullName: m.fullName,
              photoUrl: m.photoUrl ?? "",
              sortOrder: m.sortOrder,
            }))
          : fallbackMembers;

      const visionMission: VisionMissionRecord = dbVm
        ? { org, visi: dbVm.visi, misi: dbVm.misi }
        : DEFAULT_VISION_MISSION[org];

      return { members, visionMission, storageMode: "postgres" };
    } catch {
      const members = getMemoryMembers()
        .filter((m) => m.org === org)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const visionMission = getMemoryVisionMission()[org];
      return { members, visionMission, storageMode: "memory" };
    }
  },
  ["org-structure-by-org"],
  { revalidate: 60, tags: ["org-structure"] }
);

export async function getOrgStructure(
  org: OrgRole
): Promise<{
  members: MemberRecord[];
  visionMission: VisionMissionRecord;
  storageMode: "postgres" | "memory";
}> {
  return getCachedOrgStructure(org);
}

export async function createOrgMember(
  org: OrgRole,
  input: {
    group: MemberGroup;
    unitCode?: string | null;
    unitName?: string | null;
    isLeader?: boolean;
    roleTitle: string;
    fullName: string;
    photoUrl?: string | null;
    sortOrder?: number;
  }
): Promise<{ member: MemberRecord; storageMode: "postgres" | "memory" }> {
  try {
    const created = await prisma.organizationMember.create({
      data: {
        org,
        group: input.group,
        unitCode: input.unitCode ?? null,
        unitName: input.unitName ?? null,
        isLeader: Boolean(input.isLeader),
        roleTitle: input.roleTitle.trim(),
        fullName: input.fullName.trim(),
        photoUrl: input.photoUrl?.trim() || null,
        sortOrder: input.sortOrder ?? 99,
      },
    });
    revalidateTag("org-structure");
    return {
      storageMode: "postgres",
      member: {
        id: created.id,
        org: created.org as OrgRole,
        group: created.group as MemberGroup,
        unitCode: created.unitCode,
        unitName: created.unitName,
        isLeader: created.isLeader,
        roleTitle: created.roleTitle,
        fullName: created.fullName,
        photoUrl: created.photoUrl ?? "",
        sortOrder: created.sortOrder,
      },
    };
  } catch {
    const store = getMemoryMembers();
    const member: MemberRecord = {
      id: `mem-member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      org,
      group: input.group,
      unitCode: input.unitCode ?? null,
      unitName: input.unitName ?? null,
      isLeader: Boolean(input.isLeader),
      roleTitle: input.roleTitle.trim(),
      fullName: input.fullName.trim(),
      photoUrl: input.photoUrl?.trim() ?? "",
      sortOrder: input.sortOrder ?? store.filter((m) => m.org === org).length + 1,
    };
    store.push(member);
    return { member, storageMode: "memory" };
  }
}

export async function updateOrgMember(
  id: string,
  org: OrgRole,
  patch: Partial<{
    group: MemberGroup;
    unitCode: string | null;
    unitName: string | null;
    isLeader: boolean;
    roleTitle: string;
    fullName: string;
    photoUrl: string;
    sortOrder: number;
  }>
): Promise<{ member: MemberRecord | null; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.organizationMember.findFirst({
      where: { id, org },
    });
    if (!existing) {
      return { member: null, storageMode: "postgres" };
    }
    const updated = await prisma.organizationMember.update({
      where: { id },
      data: {
        ...(patch.group !== undefined ? { group: patch.group } : {}),
        ...(patch.unitCode !== undefined ? { unitCode: patch.unitCode } : {}),
        ...(patch.unitName !== undefined ? { unitName: patch.unitName } : {}),
        ...(patch.isLeader !== undefined ? { isLeader: patch.isLeader } : {}),
        ...(patch.roleTitle !== undefined ? { roleTitle: patch.roleTitle.trim() } : {}),
        ...(patch.fullName !== undefined ? { fullName: patch.fullName.trim() } : {}),
        ...(patch.photoUrl !== undefined ? { photoUrl: patch.photoUrl } : {}),
        ...(patch.sortOrder !== undefined ? { sortOrder: patch.sortOrder } : {}),
      },
    });
    revalidateTag("org-structure");
    return {
      storageMode: "postgres",
      member: {
        id: updated.id,
        org: updated.org as OrgRole,
        group: updated.group as MemberGroup,
        unitCode: updated.unitCode,
        unitName: updated.unitName,
        isLeader: updated.isLeader,
        roleTitle: updated.roleTitle,
        fullName: updated.fullName,
        photoUrl: updated.photoUrl ?? "",
        sortOrder: updated.sortOrder,
      },
    };
  } catch {
    const store = getMemoryMembers();
    const target = store.find((m) => m.id === id && m.org === org);
    if (!target) {
      return { member: null, storageMode: "memory" };
    }
    if (patch.group !== undefined) target.group = patch.group;
    if (patch.unitCode !== undefined) target.unitCode = patch.unitCode;
    if (patch.unitName !== undefined) target.unitName = patch.unitName;
    if (patch.isLeader !== undefined) target.isLeader = patch.isLeader;
    if (patch.roleTitle !== undefined) target.roleTitle = patch.roleTitle.trim();
    if (patch.fullName !== undefined) target.fullName = patch.fullName.trim();
    if (patch.photoUrl !== undefined) target.photoUrl = patch.photoUrl;
    if (patch.sortOrder !== undefined) target.sortOrder = patch.sortOrder;
    return { member: { ...target }, storageMode: "memory" };
  }
}

export async function deleteOrgMember(
  id: string,
  org: OrgRole
): Promise<{ deleted: boolean; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.organizationMember.findFirst({ where: { id, org } });
    if (!existing) return { deleted: false, storageMode: "postgres" };
    await prisma.organizationMember.delete({ where: { id } });
    revalidateTag("org-structure");
    return { deleted: true, storageMode: "postgres" };
  } catch {
    const store = getMemoryMembers();
    const index = store.findIndex((m) => m.id === id && m.org === org);
    if (index === -1) return { deleted: false, storageMode: "memory" };
    store.splice(index, 1);
    return { deleted: true, storageMode: "memory" };
  }
}

export async function saveVisionMission(
  org: OrgRole,
  input: { visi: string; misi: string[] }
): Promise<{ visionMission: VisionMissionRecord; storageMode: "postgres" | "memory" }> {
  const cleanMisi = input.misi.map((m) => m.trim()).filter(Boolean);
  try {
    const saved = await prisma.organizationVisionMission.upsert({
      where: { org },
      update: { visi: input.visi.trim(), misi: cleanMisi },
      create: { org, visi: input.visi.trim(), misi: cleanMisi },
    });
    revalidateTag("org-structure");
    return {
      storageMode: "postgres",
      visionMission: { org, visi: saved.visi, misi: saved.misi },
    };
  } catch {
    const store = getMemoryVisionMission();
    store[org] = { org, visi: input.visi.trim(), misi: cleanMisi };
    return { visionMission: { ...store[org] }, storageMode: "memory" };
  }
}
