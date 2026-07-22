// 품앗이 운영 정책 상수 (한 곳에서 관리)

/** 홍보 1건 참여(도움)를 확인받았을 때 지급되는 크레딧 */
export const CREDIT_PER_PARTICIPATION = 5;

/** 크레딧으로 추가 홍보 기회를 사용할 때 드는 비용 */
export const EXTRA_TURN_CREDIT_COST = 20;

/** 유료 추가 기회 기본 금액(원) — MVP는 운영자 수동 확인 */
export const PAID_TURN_AMOUNT = 30000;

/** 유료 분배 시 원→크레딧 환산 비율 (예: 1000원당 1크레딧) */
export const PAID_WON_PER_CREDIT = 1000;

export const SESSION_COOKIE = "poomasi_session";

/** 핸드폰 OTP 유효 시간(분) */
export const OTP_TTL_MINUTES = 5;

/** OTP 최대 입력 시도 횟수 */
export const OTP_MAX_ATTEMPTS = 5;

/** 내 차례 시작에 필요한 최소 참여율 (0~1) */
export const MIN_PARTICIPATION_RATE = 0.5;

/** 참여율 게이트 유예: 마감된 '참여 가능' 캠페인이 이 수 미만이면 게이트 면제(신규 콜드스타트) */
export const GATE_GRACE_ELIGIBLE = 3;

/** 최근 N일 소명 불참 허용 횟수 */
export const MAX_ABSENCES_PER_WINDOW = 3;
export const ABSENCE_WINDOW_DAYS = 30;

/** 요청 가능한 행동 유형 (홍보 요청 생성 시 선택지) */
export const ACTION_TYPES = [
  "좋아요",
  "댓글",
  "공유",
  "저장",
  "방문/조회",
  "팔로우",
] as const;
