import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export default async function Nav() {
  const user = await getSessionUser();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="text-xl">🤝</span>
          <span className="font-bold text-slate-900">마케팅 품앗이</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/dashboard" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              내 현황
            </Link>
            <Link href="/queue" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              순번
            </Link>
            <Link href="/campaigns" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              홍보목록
            </Link>
            <Link href="/members" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              기여도
            </Link>
            <Link href="/me" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              내 정보
            </Link>
            {user.role === "ADMIN" && (
              <Link href="/admin" className="rounded-md px-3 py-1.5 font-medium text-primary-700 hover:bg-primary-50">
                운영자
              </Link>
            )}
            <form action={logoutAction}>
              <button className="rounded-md px-3 py-1.5 text-slate-500 hover:bg-slate-100">
                로그아웃
              </button>
            </form>
          </nav>
        ) : (
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/login" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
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
