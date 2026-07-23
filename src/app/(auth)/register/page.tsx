import Nav from "@/components/Nav";
import Illustration from "@/components/Illustration";
import { RegisterForm } from "@/components/AuthForms";

export default function RegisterPage() {
  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="card p-7 sm:p-9">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">가입 신청</h1>
              <p className="mt-1.5 text-stone-600">
                가입 후 운영자 승인을 거치면 품앗이에 참여할 수 있습니다.
              </p>
            </div>
            <Illustration emoji="🤝" size="sm" className="hidden w-32 shrink-0 sm:grid" />
          </div>
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
