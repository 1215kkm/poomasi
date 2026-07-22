import Link from "next/link";
import Nav from "@/components/Nav";
import PhoneVerifyForm from "@/components/PhoneVerifyForm";
import { requireUser } from "@/lib/auth";
import { formatPhone } from "@/lib/sms";

export default async function VerifyPhonePage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const user = await requireUser();

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">핸드폰 인증</h1>
        <p className="mb-6 text-sm text-slate-600">
          믿을 수 있는 품앗이를 위해, 첫 홍보 요청 전 핸드폰 인증이 필요합니다.
          번호는 계정당 하나만 등록됩니다.
        </p>

        {user.phoneVerified ? (
          <div className="card bg-green-50">
            <p className="text-sm text-green-700">
              이미 인증된 번호입니다{user.phone ? ` (${formatPhone(user.phone)})` : ""}.
            </p>
            <Link href="/dashboard" className="mt-3 inline-block text-sm text-primary-600 hover:underline">
              내 현황으로 →
            </Link>
          </div>
        ) : (
          <div className="card">
            <PhoneVerifyForm next={searchParams.next} />
          </div>
        )}
      </main>
    </div>
  );
}
