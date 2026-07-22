import Link from "next/link";
import Nav from "@/components/Nav";

export default function LandingPage() {
  const steps = [
    { n: "1", t: "가입 & 승인", d: "소속·SNS·핸드폰 인증으로 믿을 수 있는 이웃만 모여요." },
    { n: "2", t: "순번 대기", d: "모집 차수(1차·2차) 순서대로 내 차례를 기다려요." },
    { n: "3", t: "내 차례 홍보", d: "내 차례가 오면 이웃들이 다 함께 밀어줍니다." },
    { n: "4", t: "품앗이 & 크레딧", d: "남을 도우면 크레딧이 쌓이고, 추가 기회로 돌아와요." },
  ];

  const members = [
    { i: "하", nm: "김하나", role: "하나공방", tag: "도움 받는 중", bg: "bg-primary-500", tagCls: "bg-primary-50 text-primary-600" },
    { i: "두", nm: "이두리", role: "두리카페", tag: "참여 100%", bg: "bg-mint-500", tagCls: "bg-mint-50 text-mint-600" },
    { i: "세", nm: "박세찬", role: "세찬 헬스장", tag: "다음 차례", bg: "bg-primary-400", tagCls: "bg-primary-50 text-primary-600" },
  ];

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-5xl px-4">
        {/* 히어로 */}
        <section className="py-16 text-center sm:py-20">
          <span className="badge bg-primary-100 text-primary-700">이웃끼리 함께 크는 마케팅</span>
          <h1 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.18] tracking-tight text-stone-900 sm:text-5xl">
            혼자 알리지 말고,{" "}
            <span className="text-primary-500">같이</span> 알려요.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-stone-600">
            내 차례엔 이웃들이 힘을 보태고, 이웃 차례엔 내가 보탭니다.
            순서대로, 그리고 공정하게 — 도운 만큼 크레딧으로 돌아와요.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link href="/register" className="btn-primary px-7 py-3 text-base">
              품앗이 시작하기
            </Link>
            <Link href="/queue" className="btn-ghost px-6 py-3 text-base">
              순번 구경하기
            </Link>
          </div>
        </section>

        {/* 연결(품앗이 라인) */}
        <section className="mb-20">
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            {members.map((m, idx) => (
              <div key={m.nm} className="contents">
                <div className="card flex-1 text-center transition-transform hover:-translate-y-1">
                  <div className={`mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full text-lg font-bold text-white ${m.bg}`}>
                    {m.i}
                  </div>
                  <div className="font-bold text-stone-900">{m.nm}</div>
                  <div className="text-sm text-stone-400">{m.role}</div>
                  <span className={`badge mt-3 ${m.tagCls}`}>{m.tag}</span>
                </div>
                {idx < members.length - 1 && (
                  <div className="grid shrink-0 place-items-center text-2xl text-primary-300 sm:w-10">
                    <span className="rotate-90 sm:rotate-0">↔</span>
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-stone-400">
            서로 손잡고 순번대로 밀어주는 사람들
          </p>
        </section>

        {/* 진행 단계 */}
        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary-100 font-bold text-primary-600">
                {s.n}
              </div>
              <h3 className="mt-3 font-bold text-stone-900">{s.t}</h3>
              <p className="mt-1 text-sm text-stone-600">{s.d}</p>
            </div>
          ))}
        </section>

        {/* 특징 */}
        <section className="mb-20 grid gap-4 sm:grid-cols-3">
          <div className="card">
            <h3 className="font-bold text-stone-900">🔒 믿을 수 있는 이웃</h3>
            <p className="mt-1 text-sm text-stone-600">
              초대코드·운영자 승인·핸드폰 인증으로 진성 멤버만 모입니다.
            </p>
          </div>
          <div className="card">
            <h3 className="font-bold text-stone-900">🔁 공정한 순번</h3>
            <p className="mt-1 text-sm text-stone-600">
              보류하면 다음 사람과 자동 스왑, 급할 땐 당겨쓰기를 요청해요.
            </p>
          </div>
          <div className="card">
            <h3 className="font-bold text-stone-900">🤝 기여한 만큼</h3>
            <p className="mt-1 text-sm text-stone-600">
              참여율이 낮으면 내 차례가 제한돼요. 도운 만큼 크레딧으로 돌아옵니다.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#f0e7e0] py-8 text-center text-sm text-stone-400">
        마케팅 품앗이 · 함께 크는 우리 동네 홍보
      </footer>
    </div>
  );
}
