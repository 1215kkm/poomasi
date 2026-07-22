import "server-only";

/**
 * 문자(SMS) 발송 추상화.
 *
 * 실제 운영에서는 아래 send() 내부를 문자 provider API 호출로 교체하세요.
 * (예: NHN Cloud, 네이버 SENS, 알리고, Twilio 등)
 * provider 계약/키가 준비되면 이 파일만 바꾸면 나머지 로직은 그대로 동작합니다.
 *
 * 현재는 dev용 mock: 실제 발송 대신 서버 로그에만 남깁니다.
 * SMS_PROVIDER 환경변수가 없으면(=dev) 인증코드를 화면에 표시하도록
 * 상위 액션에서 devCode 를 함께 반환합니다.
 */
export function isMockSms(): boolean {
  return !process.env.SMS_PROVIDER;
}

export async function sendSms(phone: string, message: string): Promise<void> {
  if (isMockSms()) {
    // eslint-disable-next-line no-console
    console.log(`[MOCK SMS] to ${phone}: ${message}`);
    return;
  }
  // TODO: 실제 provider 연동
  // 예) await fetch(providerUrl, { method: "POST", body: ... })
  throw new Error("SMS provider가 설정되었지만 연동 코드가 없습니다.");
}

/** 한국 휴대폰 번호 정규화(숫자만) + 형식 검증 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  // 010XXXXXXXX (11자리) 또는 011/016/017/018/019 (10~11자리)
  if (/^01[016789]\d{7,8}$/.test(digits)) return digits;
  return null;
}

/** 010-1234-5678 형태로 표시 */
export function formatPhone(digits: string): string {
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}
