# 마케팅 품앗이 (Poomasi)

멤버들이 **순번(차례)대로 돌아가며 서로의 홍보를 조직적으로 도와주는** 마케팅 품앗이 서비스입니다.
전통 "계(契)"와 SNS "engagement pod" 모델을 정직하게 결합했습니다.

> 이 앱은 저장소 내 기존 SecretAD 코드와 **분리된 독립 Next.js 앱**입니다 (`poomasi/`).

## 핵심 개념

- 멤버 모두에게 **기본 1회**의 홍보 기회를 부여
- 내 차례가 오면 멤버들이 내 홍보를 도와주고, 다른 차례엔 내가 참여
- 가입 시기 차이는 **모집 차수(1차·2차 = Cohort)**로 순번 우선순위 조정
- **신뢰 검증**: 초대코드 + 운영자 승인 + 소속·사업자·SNS 정보 제출
- **핸드폰(SMS) 인증**: 첫 홍보 요청 전 필수. 번호는 계정당 1개로 묶어 다계정 방지
- **재사용 정책**: ① 무료 재대기(맨 뒤로) ② 기여 크레딧 ③ 유료(특별 케이스, 참여 멤버에게 크레딧 환원)
- **보류**: 다음 순번과 순서 자동 스왑
- **당겨쓰기**: 급한 멤버가 공식 요청 → 운영자 승인 시 앞순번 이동

## 기술 스택

- Next.js 14 (App Router, Server Actions)
- Prisma ORM + SQLite (개발용, `DATABASE_URL`/`provider` 교체로 Postgres 전환 가능)
- 자체 세션 인증 (bcryptjs + jose, httpOnly 쿠키)
- Tailwind CSS

## 실행 방법

```bash
cd poomasi
npm install                        # 의존성 설치 (postinstall 에서 prisma generate)
npx prisma migrate dev --name init # DB 스키마 생성
npm run seed                       # 시드 데이터 삽입
npm run dev                        # http://localhost:3100
```

## 시드 계정

| 역할 | 이메일 | 비밀번호 | 비고 |
|---|---|---|---|
| 운영자 | admin@poomasi.test | admin1234 | 승인/차수/초대/요청 관리 |
| 멤버 | hana@poomasi.test | test1234 | **현재 차례** + 진행 중 홍보 보유 |
| 멤버 | duri@poomasi.test | test1234 | 대기 · 참여 데모 |
| 멤버 | sechan@poomasi.test | test1234 | 대기 (2차 모집) |
| 신청자 | boryu@poomasi.test | test1234 | 승인 대기 상태 |

초대코드: `WELCOME2026`

## 핸드폰(SMS) 인증

첫 홍보 요청 전 핸드폰 인증이 필요합니다 (`/verify-phone`). 번호는 `User.phone`에 unique 로
저장되어 한 번호로 여러 계정을 만들 수 없습니다.

- **실제 문자 발송**: `src/lib/sms.ts` 의 `sendSms()` 내부를 문자 provider(NHN Cloud·네이버 SENS·알리고·Twilio 등)
  호출로 교체하고 `SMS_PROVIDER` 환경변수를 설정하면 됩니다.
- **개발 모드**: `SMS_PROVIDER` 가 없으면 실제 발송 대신 인증코드를 화면에 표시(mock)합니다.
- OTP 는 6자리, `OTP_TTL_MINUTES`(기본 5분) 유효, `OTP_MAX_ATTEMPTS`(기본 5회) 시도 제한.

> 참고: SMS 인증은 "번호 소유"만 확인합니다. 실명·중복가입(CI/DI)까지 막으려면 본인확인기관
> (PASS·나이스 등) 연동이 필요하며, 이는 사업자 계약이 전제됩니다 (범위 밖).

## 데모 시나리오 (end-to-end)

1. 운영자 로그인 → `/admin/members`에서 **최보류** 승인 → 대기열 편입 확인 (`/queue`)
2. **김하나**(현재 차례)로 로그인 → `/campaigns/new`로 홍보 요청 생성
   - (핸드폰 인증 게이트 데모: 새로 가입 → 운영자 승인 → 로그인 → `/verify-phone`에서 dev 코드로 인증하면 홍보 요청 가능)
3. **이두리**로 로그인 → `/campaigns`에서 그 홍보에 참여(인증 링크 제출)
4. 김하나로 다시 로그인 → 캠페인 상세에서 참여 **확인**(크레딧 지급) → **홍보 완료** → 다음 순번(이두리) 승격
5. 대기 멤버의 **보류**(순서 스왑) / **당겨쓰기 요청** → 운영자 승인
6. 기회 사용 후 **크레딧 추가** / **무료 재대기** / **유료 신청 → 운영자 결제 확인 → 완료 시 분배** 확인

## 운영 정책 상수

`src/lib/constants.ts`에서 조정합니다.

- `CREDIT_PER_PARTICIPATION` — 참여 확인당 지급 크레딧 (기본 5)
- `EXTRA_TURN_CREDIT_COST` — 크레딧 추가 기회 비용 (기본 20)
- `PAID_TURN_AMOUNT` — 유료 추가 기회 금액(원, 기본 30,000)
- `PAID_WON_PER_CREDIT` — 유료 분배 시 원→크레딧 환산 (기본 1,000원 = 1C)

## 참고 (범위 밖)

실제 결제 PG 연동, 이메일/푸시 알림, SNS OAuth 자동 인증 등은 이후 확장 대상입니다.
현재 유료 결제는 운영자 수동 확인 방식입니다.
