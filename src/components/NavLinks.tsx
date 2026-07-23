"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import Avatar from "./Avatar";

const LINKS = [
  { href: "/dashboard", label: "내 현황" },
  { href: "/queue", label: "순번" },
  { href: "/campaigns", label: "홍보목록" },
  { href: "/members", label: "기여도" },
  { href: "/me", label: "내 정보" },
];

export default function NavLinks({
  isAdmin,
  userName,
}: {
  isAdmin: boolean;
  userName: string;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const links = isAdmin ? [...LINKS, { href: "/admin", label: "운영자" }] : LINKS;

  return (
    <nav className="flex items-center gap-1 text-sm sm:gap-2">
      {links.map((l) => {
        const active = isActive(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`relative rounded-full px-2.5 py-1.5 transition-colors sm:px-3 ${
              active
                ? "font-semibold text-primary-600"
                : "text-stone-600 hover:text-primary-600"
            }`}
          >
            {l.label}
            {active && (
              <span className="absolute inset-x-2.5 -bottom-[13px] hidden h-0.5 rounded-full bg-primary-500 sm:block" />
            )}
          </Link>
        );
      })}
      <span className="mx-1 hidden items-center gap-2 border-l border-[#f0e7e0] pl-3 sm:flex">
        <Avatar name={userName} size="sm" />
        <span className="hidden text-sm font-medium text-stone-700 md:inline">{userName}</span>
      </span>
      <form action={logoutAction}>
        <button className="rounded-full px-2.5 py-1.5 text-stone-400 hover:text-stone-600 sm:px-3">
          로그아웃
        </button>
      </form>
    </nav>
  );
}
