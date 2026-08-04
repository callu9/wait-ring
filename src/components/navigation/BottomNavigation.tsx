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
      className="fixed inset-x-0 bottom-0 z-10 flex h-[10%] min-h-14 justify-center bg-white shadow-[0_-1px_10px_3px_#cecece]"
    >
      {navigationItems.map((item) => {
        const isActive = isActiveRoute(activePathname, item.href);

        return (
          <Link
            aria-current={isActive ? "page" : undefined}
            aria-label={item.label}
            className="m-auto inline-block w-1/5 max-w-[85px] p-[5px] text-center"
            href={item.href}
            key={item.href}
          >
            <Image
              alt=""
              className="h-auto w-[70%] p-[5%]"
              priority={item.href === "/"}
              src={isActive ? item.activeIcon : item.icon}
            />
          </Link>
        );
      })}
    </nav>
  );
}
