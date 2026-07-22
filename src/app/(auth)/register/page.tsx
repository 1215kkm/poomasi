import Nav from "@/components/Nav";
import { RegisterForm } from "@/components/AuthForms";

export default function RegisterPage() {
  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">가입 신청</h1>
        <p className="mb-6 text-sm text-slate-600">
          가입 후 운영자 승인을 거치면 품앗이에 참여할 수 있습니다.
        </p>
        <div className="card">
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
