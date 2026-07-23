import Link from "next/link";
import Nav from "@/components/Nav";
import PhoneVerifyForm from "@/components/PhoneVerifyForm";
import Illustration from "@/components/Illustration";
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
      <main className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 md:grid-cols-2">
        {/* 좌: 소개 */}
        <div>
          <span className="badge bg-primary-100 text-primary-700">믿을수록 커지는 우리 동네 품앗이</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-stone-900">
            안전한 품앗이의 시작,
            <br />
            <span className="text-primary-500">핸드폰 인증</span>
          </h1>
          <p className="mt-4 max-w-sm text-stone-600">
            정확한 순번 운영과 신뢰할 수 있는 홍보를 위해 계정당 하나의 휴대폰 번호만
            등록할 수 있어요. 안심하고 함께 사용하세요.
          </p>
          <Illustration emoji="📱" size="lg" className="mt-8 max-w-xs" />
        </div>

        {/* 우: 인증 카드 */}
        <div className="card p-7">
          <h2 className="text-center text-2xl font-extrabold text-stone-900">핸드폰 인증</h2>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm text-stone-600">
            믿을 수 있는 품앗이를 위해, 첫 홍보 요청 전 핸드폰 인증이 필요합니다.
            번호는 계정당 하나만 등록됩니다.
          </p>
          <div className="mt-6 border-t border-[#f0e7e0] pt-6">
            {user.phoneVerified ? (
              <div className="rounded-xl bg-green-50 p-4 text-center">
                <p className="text-sm text-green-700">
                  이미 인증된 번호입니다{user.phone ? ` (${formatPhone(user.phone)})` : ""}.
                </p>
                <Link href="/dashboard" className="mt-3 inline-block text-sm font-semibold text-primary-600 hover:underline">
                  내 현황으로 →
                </Link>
              </div>
            ) : (
              <PhoneVerifyForm next={searchParams.next} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
