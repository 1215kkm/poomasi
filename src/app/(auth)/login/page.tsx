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
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">로그인</h1>
        {searchParams.registered && (
          <p className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            가입 신청이 완료되었습니다. 운영자 승인 후 품앗이에 참여할 수 있어요.
          </p>
        )}
        <div className="card">
          <LoginForm next={searchParams.next} />
        </div>
      </main>
    </div>
  );
}
