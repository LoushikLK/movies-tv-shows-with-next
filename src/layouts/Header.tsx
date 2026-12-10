import {
  InstallMobile,
  Logout,
  ModeNight,
  Person,
  Search,
  WbSunny,
} from "@mui/icons-material";
import { useAppContext } from "context";
import { usePwaInstall } from "hooks";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import { useToast } from "components/ui";

interface HeaderProps {
  darkTheme: boolean;
  setDarkTheme: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { href: "/", text: "Home" },
  { href: "/movies", text: "Movies" },
  { href: "/tvshows", text: "TV Shows" },
  { href: "/newpopular", text: "New & Popular" },
];

const Header = ({ setDarkTheme, darkTheme, onOpenSearch }: HeaderProps) => {
  const [showProfile, setShowProfile] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, refetchUser } = useAppContext();
  const { toast } = useToast();
  const { canInstallNative, isIosSafari, promptInstall } = usePwaInstall();

  // Escape closes profile dropdown
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProfile(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close profile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close profile menu on route change
  useEffect(() => {
    setShowProfile(false);
  }, [router.asPath]);

  const handleInstallClick = async () => {
    if (canInstallNative) {
      await promptInstall();
      return;
    }
    if (isIosSafari) {
      toast({
        variant: "info",
        title: "Install MovieHub on iOS",
        description:
          "Tap the Share button in Safari, then choose \"Add to Home Screen\".",
        durationMs: 6000,
      });
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/user/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await response.json();

      if (response.status !== 200) {
        toast({
          variant: "error",
          title: "Sign out failed",
          description: json.message || "Please try again.",
        });
        return;
      }

      setShowProfile(false);
      toast({
        variant: "success",
        title: "Signed out",
        description: json.message || "You have been signed out.",
      });
      refetchUser();
    } catch {
      toast({
        variant: "error",
        title: "Something went wrong",
        description: "Please try again.",
      });
    }
  };

  const userInitial = (
    user?.userName?.[0] ||
    user?.name?.[0] ||
    ""
  ).toUpperCase();

  return (
    <header className="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pt-[env(safe-area-inset-top)] pointer-events-none">
      <div className="pointer-events-auto mx-auto flex h-14 sm:h-[3.75rem] max-w-6xl items-center justify-between gap-3 rounded-full liquid-glass px-3 sm:px-5 transition-all duration-300">
        {/* Left: Brand + Desktop Pill Nav */}
        <div className="flex items-center gap-4 lg:gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg sm:text-xl font-extrabold tracking-tight text-[var(--text-primary)] shrink-0 pl-1"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white text-sm font-black shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_4px_12px_rgba(20,184,166,0.35)]">
              M
            </span>
            <span>
              Movie<span className="text-[var(--accent-primary)]">Hub</span>
            </span>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1 rounded-full border border-[var(--liquid-glass-rim)] bg-white/5 dark:bg-white/[0.04] p-1"
            aria-label="Main"
          >
            {NAV_LINKS.map((link) => {
              const isActive = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)]"
                      : "text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {link.text}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Install App, Search Pill, Theme Toggle Pill, Profile Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {(canInstallNative || isIosSafari) && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label="Install MovieHub app"
              title="Install MovieHub App"
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-full liquid-glass-control border-[var(--accent-primary)]/40 px-3 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition-all cursor-pointer"
            >
              <InstallMobile sx={{ fontSize: 16 }} />
              <span className="hidden sm:inline">Install App</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open search"
            className="inline-flex h-10 sm:h-9 items-center gap-2 rounded-full liquid-glass-control px-3 sm:px-3.5 text-sm text-[var(--text-muted)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--text-primary)] transition-all cursor-pointer"
          >
            <Search fontSize="small" className="text-[var(--accent-primary)]" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden lg:inline-flex items-center rounded-full border border-[var(--border-strong)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setDarkTheme((prev) => !prev)}
            aria-label={
              darkTheme ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full liquid-glass-control text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)] transition-all cursor-pointer"
          >
            {darkTheme ? (
              <WbSunny fontSize="small" className="text-amber-400" />
            ) : (
              <ModeNight fontSize="small" className="text-teal-600" />
            )}
          </button>

          {/* User Menu / Sign In */}
          <div className="relative" ref={profileRef}>
            {user?._id ? (
              <button
                type="button"
                onClick={() => setShowProfile((prev) => !prev)}
                aria-label="Open user menu"
                className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--accent-primary)] text-sm font-bold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_4px_12px_rgba(20,184,166,0.35)] hover:bg-[var(--accent-primary-hover)] transition-all cursor-pointer"
              >
                {userInitial || <Person fontSize="small" />}
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-10 sm:h-9 items-center rounded-full bg-[var(--accent-primary)] px-4 text-xs sm:text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_4px_12px_rgba(20,184,166,0.35)] hover:bg-[var(--accent-primary-hover)] transition-all"
              >
                Sign In
              </Link>
            )}

            {user?._id && showProfile && (
              <div className="absolute right-0 mt-3 w-56 rounded-2xl liquid-glass p-1.5 shadow-2xl">
                <div className="border-b border-[var(--border-subtle)] px-3 py-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {user?.name || user?.userName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {user?.email}
                  </p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setShowProfile(false)}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors"
                >
                  <Person fontSize="small" />
                  Profile &amp; Favorites
                </Link>
                {(canInstallNative || isIosSafari) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfile(false);
                      void handleInstallClick();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)] transition-colors cursor-pointer"
                  >
                    <InstallMobile fontSize="small" />
                    Install App
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--accent-danger)] hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Logout fontSize="small" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
