"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import etcActiveIcon from "@/image/etc-activate.png";
import etcIcon from "@/image/etc.png";
import likedActiveIcon from "@/image/liked-activate.png";
import likedIcon from "@/image/liked.png";
import mainActiveIcon from "@/image/main-activate.png";
import mainIcon from "@/image/main.png";
import myWaitActiveIcon from "@/image/my-wait-activate.png";
import myWaitIcon from "@/image/my-wait.png";
import searchActiveIcon from "@/image/search-activate.png";
import searchIcon from "@/image/search.png";

type NavigationItem = {
  href: string;
  label: string;
  icon: StaticImageData;
  activeIcon: StaticImageData;
};

const navigationItems: NavigationItem[] = [
  { href: "/", label: "홈", icon: mainIcon, activeIcon: mainActiveIcon },
  { href: "/search", label: "검색", icon: searchIcon, activeIcon: searchActiveIcon },
  { href: "/my-wait", label: "나의 웨이팅", icon: myWaitIcon, activeIcon: myWaitActiveIcon },
  { href: "/liked", label: "찜", icon: likedIcon, activeIcon: likedActiveIcon },
  { href: "/etc", label: "더보기", icon: etcIcon, activeIcon: etcActiveIcon },
];

function isActiveRoute(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

type BottomNavigationProps = {
  pathname?: string;
};

export default function BottomNavigation({ pathname }: BottomNavigationProps) {
  const currentPathname = usePathname();
  const activePathname = pathname ?? currentPathname;

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-10 flex h-[calc(72px+env(safe-area-inset-bottom))] justify-center border-t border-[var(--line)] bg-[var(--surface)] shadow-[0_-4px_18px_rgba(36,21,14,0.06)]"
    >
      {navigationItems.map((item) => {
        const isActive = isActiveRoute(activePathname, item.href);

        return (
          <Link
            aria-current={isActive ? "page" : undefined}
            aria-label={item.label}
            className={`relative flex min-h-[72px] w-1/5 max-w-[88px] flex-col items-center justify-center gap-0.5 px-1 text-center text-xs font-bold transition-colors ${isActive ? "text-[var(--primary)]" : "text-[var(--text-muted)]"}`}
            href={item.href}
            key={item.href}
          >
            <Image
              alt=""
              className="h-5 w-5 object-contain"
              priority={item.href === "/"}
              src={isActive ? item.activeIcon : item.icon}
            />
            <span>{item.label}</span>
            {isActive && <span aria-hidden="true" className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--primary)]" />}
          </Link>
        );
      })}
    </nav>
  );
}
