import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export default async function Nav() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-20 border-b border-[#f0e7e0] bg-[#fbf6f2]/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-500 text-sm font-bold text-white shadow-soft">
            품
          </span>
          <span className="font-extrabold tracking-tight text-stone-900">마케팅 품앗이</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-0.5 text-sm">
            <Link href="/dashboard" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              내 현황
            </Link>
            <Link href="/queue" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              순번
            </Link>
            <Link href="/campaigns" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              홍보목록
            </Link>
            <Link href="/members" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              기여도
            </Link>
            <Link href="/me" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              내 정보
            </Link>
            {user.role === "ADMIN" && (
              <Link href="/admin" className="rounded-full px-3 py-1.5 font-semibold text-primary-700 hover:bg-primary-50">
                운영자
              </Link>
            )}
            <form action={logoutAction}>
              <button className="rounded-full px-3 py-1.5 text-stone-500 hover:bg-stone-100">
                로그아웃
              </button>
            </form>
          </nav>
        ) : (
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/login" className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-primary-50 hover:text-primary-700">
              로그인
            </Link>
            <Link href="/register" className="btn-primary">
              가입하기
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
