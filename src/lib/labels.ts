// 상태값 → 한국어 라벨 + 뱃지 색상 (클라이언트/서버 공용, 순수 함수)

export const memberStatusLabel: Record<string, string> = {
  PENDING: "승인 대기",
  APPROVED: "승인됨",
  REJECTED: "거절됨",
  SUSPENDED: "정지됨",
};

export const queueStatusLabel: Record<string, string> = {
  WAITING: "대기",
  ACTIVE: "현재 차례",
  HELD: "휴면",
  DONE: "기회 사용함",
};

export const campaignStatusLabel: Record<string, string> = {
  ACTIVE: "진행 중",
  COMPLETED: "완료",
  CANCELLED: "취소됨",
};

export const turnSourceLabel: Record<string, string> = {
  BASE: "기본 순번",
  FREE: "추가(무료)",
  CREDIT: "추가(크레딧)",
  PAID: "추가(유료)",
  PRIORITY: "당겨쓰기",
};

export const paymentStatusLabel: Record<string, string> = {
  PENDING: "확인 대기",
  PAID: "결제 확인",
  DISTRIBUTED: "분배 완료",
};

export function badgeClass(kind: string): string {
  switch (kind) {
    case "APPROVED":
    case "ACTIVE":
    case "COMPLETED":
    case "PAID":
      return "bg-green-100 text-green-700";
    case "PENDING":
    case "WAITING":
    case "HELD":
      return "bg-amber-100 text-amber-700";
    case "REJECTED":
    case "CANCELLED":
    case "SUSPENDED":
      return "bg-red-100 text-red-700";
    case "DONE":
    case "DISTRIBUTED":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-primary-100 text-primary-700";
  }
}
