import "server-only";
import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./db";

type Tx = Prisma.TransactionClient | PrismaClient;
type TurnSource = "BASE" | "FREE" | "CREDIT" | "PAID" | "PRIORITY";

/**
 * DONE 이 아닌 대기열 항목을 position 순으로 재정렬(1..n)하고,
 * 맨 앞을 ACTIVE, 나머지를 WAITING 으로 맞춘다.
 */
async function reindexAndRecomputeActive(tx: Tx, orderedIds?: string[]) {
  let entries = await tx.queueEntry.findMany({
    where: { status: { not: "DONE" } },
    orderBy: { position: "asc" },
  });

  // 명시적 순서가 주어지면 그 순서를 우선 적용
  if (orderedIds) {
    const byId = new Map(entries.map((e) => [e.id, e]));
    const ordered = orderedIds
      .map((id) => byId.get(id))
      .filter((e): e is (typeof entries)[number] => Boolean(e));
    // 누락된 항목이 있으면 뒤에 붙임
    for (const e of entries) if (!orderedIds.includes(e.id)) ordered.push(e);
    entries = ordered;
  }

  let activeAssigned = false;
  for (let i = 0; i < entries.length; i++) {
    const desiredPos = i + 1;
    const e = entries[i];
    // HELD(휴면)는 순번은 유지하되 현재 차례가 되지 않고 건너뛴다.
    let desiredStatus: "ACTIVE" | "WAITING" | "HELD";
    if (e.status === "HELD") {
      desiredStatus = "HELD";
    } else if (!activeAssigned) {
      desiredStatus = "ACTIVE";
      activeAssigned = true;
    } else {
      desiredStatus = "WAITING";
    }
    if (e.position !== desiredPos || e.status !== desiredStatus) {
      await tx.queueEntry.update({
        where: { id: e.id },
        data: { position: desiredPos, status: desiredStatus },
      });
    }
  }
}

/** 휴면 모드 토글: 순번에서 일시 제외(HELD)/복귀(WAITING) */
export async function setVacation(userId: string, on: boolean) {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { onVacation: on },
    });
    const entry = await tx.queueEntry.findUnique({ where: { userId } });
    if (entry && entry.status !== "DONE") {
      if (on && entry.status !== "HELD") {
        await tx.queueEntry.update({
          where: { id: entry.id },
          data: { status: "HELD" },
        });
      } else if (!on && entry.status === "HELD") {
        await tx.queueEntry.update({
          where: { id: entry.id },
          data: { status: "WAITING" },
        });
      }
    }
    await reindexAndRecomputeActive(tx);
  });
}

/** 전체 대기열 (position 순, 사용자 정보 포함) */
export function getQueue() {
  return prisma.queueEntry.findMany({
    orderBy: [{ status: "asc" }, { position: "asc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          affiliation: true,
          cohort: { select: { name: true, order: true } },
        },
      },
    },
  });
}

/** 현재 차례(ACTIVE) 항목 */
export function getActiveEntry() {
  return prisma.queueEntry.findFirst({
    where: { status: "ACTIVE" },
    include: { user: true },
  });
}

/** 승인된 멤버를 대기열 맨 뒤에 추가 (아직 없을 때만) */
export async function ensureQueued(userId: string) {
  const existing = await prisma.queueEntry.findUnique({ where: { userId } });
  if (existing) return existing;
  const last = await prisma.queueEntry.findFirst({
    orderBy: { position: "desc" },
  });
  const entry = await prisma.queueEntry.create({
    data: { userId, position: (last?.position ?? 0) + 1, status: "WAITING" },
  });
  await reindexAndRecomputeActive(prisma);
  return entry;
}

/**
 * 다음 차례 멤버가 보류 → 바로 다음 순번과 순서를 맞바꾼다.
 */
export async function deferTurn(userId: string) {
  await prisma.$transaction(async (tx) => {
    const me = await tx.queueEntry.findUnique({ where: { userId } });
    if (!me || me.status === "DONE") {
      throw new Error("보류할 수 있는 상태가 아닙니다.");
    }
    const next = await tx.queueEntry.findFirst({
      where: { status: { not: "DONE" }, position: { gt: me.position } },
      orderBy: { position: "asc" },
    });
    if (!next) {
      throw new Error("바로 다음 순번이 없어 보류할 수 없습니다.");
    }
    const myPos = me.position;
    await tx.queueEntry.update({
      where: { id: me.id },
      data: { position: next.position },
    });
    await tx.queueEntry.update({
      where: { id: next.id },
      data: { position: myPos },
    });
    await reindexAndRecomputeActive(tx);
  });
}

/**
 * 당겨쓰기(우선요청) 승인 → 현재 차례 바로 뒤로 이동.
 */
export async function moveBehindActive(userId: string) {
  await prisma.$transaction(async (tx) => {
    const me = await tx.queueEntry.findUnique({ where: { userId } });
    if (!me || me.status === "DONE") {
      throw new Error("우선 배치할 수 있는 상태가 아닙니다.");
    }
    const entries = await tx.queueEntry.findMany({
      where: { status: { not: "DONE" } },
      orderBy: { position: "asc" },
    });
    const active = entries[0];
    const rest = entries.filter((e) => e.id !== me.id && e.id !== active?.id);
    const order =
      active && active.id !== me.id
        ? [active.id, me.id, ...rest.map((e) => e.id)]
        : [me.id, ...rest.map((e) => e.id)];
    await reindexAndRecomputeActive(tx, order);
  });
}

/**
 * 기본/추가 차례로 확보된 상태에서 대기열 맨 뒤로 재진입.
 * 재사용(무료/크레딧/유료) 시 사용. 확보 방식은 pendingTurnSource 로 기록.
 */
export async function requeueAtBack(userId: string, source: TurnSource) {
  await prisma.$transaction(async (tx) => {
    const me = await tx.queueEntry.findUnique({ where: { userId } });
    const last = await tx.queueEntry.findFirst({
      orderBy: { position: "desc" },
    });
    const backPos = (last?.position ?? 0) + 1;
    if (me) {
      await tx.queueEntry.update({
        where: { id: me.id },
        data: { position: backPos, status: "WAITING", pendingTurnSource: source },
      });
    } else {
      await tx.queueEntry.create({
        data: {
          userId,
          position: backPos,
          status: "WAITING",
          isBaseTurnUsed: true,
          pendingTurnSource: source,
        },
      });
    }
    await reindexAndRecomputeActive(tx);
  });
}

/**
 * 현재 차례(캠페인) 완료 처리 → DONE, 기본기회 사용 표시, 다음 사람 승격.
 */
export async function completeTurn(userId: string) {
  await prisma.$transaction(async (tx) => {
    const me = await tx.queueEntry.findUnique({ where: { userId } });
    if (me) {
      await tx.queueEntry.update({
        where: { id: me.id },
        data: { status: "DONE", isBaseTurnUsed: true, pendingTurnSource: null },
      });
    }
    await reindexAndRecomputeActive(tx);
  });
}
