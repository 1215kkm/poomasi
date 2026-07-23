import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 시드 데이터 초기화 중...");

  // 개발용: 기존 데이터 정리 (관계 역순 삭제)
  await prisma.creditTransaction.deleteMany();
  await prisma.absence.deleteMany();
  await prisma.participation.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.priorityRequest.deleteMany();
  await prisma.queueEntry.deleteMany();
  await prisma.phoneVerification.deleteMany();
  await prisma.inviteCode.deleteMany();
  await prisma.user.deleteMany();
  await prisma.cohort.deleteMany();

  const hash = (pw: string) => bcrypt.hashSync(pw, 10);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // 모집 차수
  const cohort1 = await prisma.cohort.create({
    data: { name: "1차 모집", order: 1 },
  });
  const cohort2 = await prisma.cohort.create({
    data: { name: "2차 모집", order: 2 },
  });

  // 운영자
  const admin = await prisma.user.create({
    data: {
      email: "admin@poomasi.test",
      passwordHash: hash("admin1234"),
      name: "운영자",
      role: "ADMIN",
      status: "APPROVED",
      approvedAt: new Date(),
      phone: "01011119999",
      phoneVerified: true,
      phoneVerifiedAt: new Date(),
    },
  });

  // 승인된 멤버 3명 (1차 2명, 2차 1명) — 순번 대기열 구성
  const hana = await prisma.user.create({
    data: {
      email: "hana@poomasi.test",
      passwordHash: hash("test1234"),
      name: "김하나",
      status: "APPROVED",
      approvedAt: weekAgo,
      affiliation: "하나공방 (수제 캔들)",
      snsUrl: "https://instagram.com/hana_candle",
      cohortId: cohort1.id,
      credits: 20,
      phone: "01011110001",
      phoneVerified: true,
      phoneVerifiedAt: new Date(),
    },
  });
  const duri = await prisma.user.create({
    data: {
      email: "duri@poomasi.test",
      passwordHash: hash("test1234"),
      name: "이두리",
      status: "APPROVED",
      approvedAt: weekAgo,
      affiliation: "두리카페",
      snsUrl: "https://instagram.com/duri_cafe",
      cohortId: cohort1.id,
      credits: 10,
      phone: "01011110002",
      phoneVerified: true,
      phoneVerifiedAt: new Date(),
    },
  });
  const sechan = await prisma.user.create({
    data: {
      email: "sechan@poomasi.test",
      passwordHash: hash("test1234"),
      name: "박세찬",
      status: "APPROVED",
      approvedAt: weekAgo,
      affiliation: "세찬 헬스장",
      snsUrl: "https://instagram.com/sechan_gym",
      cohortId: cohort2.id,
      credits: 0,
      phone: "01011110003",
      phoneVerified: true,
      phoneVerifiedAt: new Date(),
    },
  });

  // 순번 대기열: 김하나(현재 차례) → 이두리 → 박세찬
  await prisma.queueEntry.create({
    data: { userId: hana.id, position: 1, status: "ACTIVE" },
  });
  await prisma.queueEntry.create({
    data: { userId: duri.id, position: 2, status: "WAITING" },
  });
  await prisma.queueEntry.create({
    data: { userId: sechan.id, position: 3, status: "WAITING" },
  });

  // 승인 대기 멤버 1명 (운영자 검토 데모용)
  await prisma.user.create({
    data: {
      email: "boryu@poomasi.test",
      passwordHash: hash("test1234"),
      name: "최보류",
      status: "PENDING",
      affiliation: "보류상점",
      businessNo: "123-45-67890",
      snsUrl: "https://instagram.com/boryu_shop",
      cohortId: cohort2.id,
    },
  });

  // 초대코드 1개 (미사용)
  await prisma.inviteCode.create({
    data: { code: "WELCOME2026", createdById: admin.id },
  });

  // 현재 차례(김하나)의 진행 중 캠페인 + 이두리의 참여(미확인)
  const campaign = await prisma.campaign.create({
    data: {
      ownerId: hana.id,
      title: "신제품 캔들 인스타 게시물 홍보",
      affiliation: "하나공방 (수제 캔들)",
      targetUrl: "https://instagram.com/p/example123",
      description: "가을 시즌 신제품 캔들 게시물입니다. 좋아요와 진심 어린 댓글 부탁드려요!",
      actionType: "좋아요, 댓글",
      goalCount: 10,
      source: "BASE",
      status: "ACTIVE",
    },
  });
  await prisma.participation.create({
    data: {
      campaignId: campaign.id,
      userId: duri.id,
      proofUrl: "https://instagram.com/p/example123#comment",
      confirmed: false,
    },
  });

  // 지난(완료) 홍보들 — 기여도(참여율) 데모용.
  // 김하나·이두리는 꾸준히 도와 참여율 높음, 박세찬은 참여 이력이 없어 게이트에 걸림.
  const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const pastCampaigns: { owner: string; day: number; helpers: string[] }[] = [
    { owner: hana.id, day: 5, helpers: [duri.id] },
    { owner: duri.id, day: 4, helpers: [hana.id] },
    { owner: hana.id, day: 2, helpers: [duri.id] },
  ];
  for (const [i, pc] of pastCampaigns.entries()) {
    const c = await prisma.campaign.create({
      data: {
        ownerId: pc.owner,
        title: `지난 홍보 #${i + 1}`,
        affiliation: "품앗이 멤버",
        targetUrl: `https://instagram.com/p/past${i + 1}`,
        description: "완료된 지난 홍보입니다.",
        actionType: "좋아요, 댓글",
        source: "BASE",
        status: "COMPLETED",
        createdAt: daysAgo(pc.day),
        completedAt: daysAgo(pc.day),
      },
    });
    for (const uid of pc.helpers) {
      await prisma.participation.create({
        data: { campaignId: c.id, userId: uid, confirmed: true },
      });
    }
  }

  console.log("✅ 시드 완료");
  console.log("──────────────────────────────");
  console.log("운영자 로그인:  admin@poomasi.test / admin1234");
  console.log("멤버 로그인:    hana@poomasi.test / test1234 (현재 차례)");
  console.log("              duri@poomasi.test / test1234");
  console.log("              sechan@poomasi.test / test1234");
  console.log("승인 대기 멤버: boryu@poomasi.test / test1234 (핸드폰 미인증)");
  console.log("초대코드:       WELCOME2026");
  console.log("──────────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
