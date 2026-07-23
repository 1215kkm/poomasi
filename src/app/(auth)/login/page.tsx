import Nav from "@/components/Nav";
import { LoginForm } from "@/components/AuthForms";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; registered?: string };
}) {
  return (
    <div>
      <Nav />
      <main className="mx-auto flex max-w-md flex-col px-4 py-16">
        <div className="relative">
          {/* 일러스트 포인트 */}
          <div
            className="pointer-events-none absolute -right-2 -top-8 text-5xl drop-shadow-sm"
            aria-hidden="true"
          >
            🔑
          </div>
          <div className="card p-7">
            <h1 className="text-center text-3xl font-extrabold text-stone-900">로그인</h1>
            {searchParams.registered && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                <span aria-hidden="true">✅</span>
                <span>가입 신청이 완료되었습니다. 운영자 승인 후 품앗이에 참여할 수 있어요.</span>
              </div>
            )}
            <div className="mt-6">
              <LoginForm next={searchParams.next} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
