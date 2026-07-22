import Link from "next/link";
import Nav from "@/components/Nav";

export default function LandingPage() {
  const steps = [
    { n: "1", t: "가입 & 승인", d: "소속·SNS 정보를 제출하고 초대코드/운영자 승인으로 신뢰를 검증해요." },
    { n: "2", t: "순번 대기", d: "모집 차수(1차·2차) 순서대로 내 차례를 기다려요." },
    { n: "3", t: "내 차례 홍보", d: "내 차례가 오면 홍보를 요청하고, 멤버들이 조직적으로 도와줘요." },
    { n: "4", t: "품앗이 & 크레딧", d: "남을 도우면 크레딧이 쌓이고, 이 크레딧으로 추가 기회를 얻어요." },
  ];

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-5xl px-4">
        <section className="py-16 text-center">
          <span className="badge bg-primary-100 text-primary-700">함께 크는 마케팅</span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            서로의 홍보를 <span className="text-primary-600">순번대로</span> 도와주는
            <br />
            마케팅 품앗이
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            멤버 모두에게 <b>기본 1회</b>의 홍보 기회를 드려요. 내 차례엔 모두가 나를 돕고,
            다른 차례엔 내가 돕습니다. 전통 &ldquo;계(契)&rdquo;처럼 순서대로, 그리고 공정하게.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3 text-base">
              지금 가입하기
            </Link>
            <Link href="/login" className="btn-ghost px-6 py-3 text-base">
              로그인
            </Link>
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 font-bold text-white">
                {s.n}
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">{s.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.d}</p>
            </div>
          ))}
        </section>

        <section className="mb-16 grid gap-4 sm:grid-cols-3">
          <div className="card">
            <h3 className="font-semibold text-slate-900">🔒 믿을 수 있는 멤버</h3>
            <p className="mt-1 text-sm text-slate-600">
              초대코드 + 운영자 승인, 소속·사업자·SNS 인증으로 진성 멤버만 참여합니다.
            </p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-slate-900">🔁 공정한 순번</h3>
            <p className="mt-1 text-sm text-slate-600">
              보류 시 다음 사람과 자동 스왑, 급할 땐 당겨쓰기 공식 요청으로 유연하게.
            </p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-slate-900">🎫 추가 기회</h3>
            <p className="mt-1 text-sm text-slate-600">
              기여 크레딧·무료 재대기·(특별 시) 유료로 한 번 더. 유료 금액은 참여 멤버에게 환원돼요.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
