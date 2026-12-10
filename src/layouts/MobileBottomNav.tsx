import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  HomeRounded,
  LiveTvRounded,
  LocalFireDepartmentRounded,
  MovieRounded,
  SearchRounded,
} from "@mui/icons-material";

interface MobileBottomNavProps {
  onOpenSearch: () => void;
  searchOpen?: boolean;
}

const BOTTOM_LINKS = [
  { href: "/", label: "Home", Icon: HomeRounded },
  { href: "/movies", label: "Movies", Icon: MovieRounded },
  { href: "/tvshows", label: "TV", Icon: LiveTvRounded },
  { href: "/newpopular", label: "Popular", Icon: LocalFireDepartmentRounded },
];

const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onOpenSearch,
  searchOpen = false,
}) => {
  const router = useRouter();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-md rounded-full glass-panel shadow-2xl pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="flex items-center justify-around gap-1 px-2 py-1.5">
        {BOTTOM_LINKS.map(({ href, label, Icon }) => {
          const isActive = !searchOpen && router.pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[44px] min-w-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-semibold tracking-tight transition-all duration-200 ${
                isActive
                  ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
              }`}
            >
              <Icon sx={{ fontSize: 20 }} />
              <span className="leading-none">{label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open search"
          aria-pressed={searchOpen}
          className={`flex min-h-[44px] min-w-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-semibold tracking-tight transition-all duration-200 cursor-pointer ${
            searchOpen
              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] shadow-sm"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
          }`}
        >
          <SearchRounded sx={{ fontSize: 20 }} />
          <span className="leading-none">Search</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
