import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { SearchArea } from "components/search";
import Footer from "./Footer";
import Header from "./Header";
import MobileBottomNav from "./MobileBottomNav";

type Props = {
  children: React.ReactNode;
  title?: string;
};

const Layout = ({ children, title = "Movie Hub" }: Props) => {
  const [darkTheme, setDarkTheme] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("darkTheme");
    if (stored !== null) {
      setDarkTheme(stored === "true");
    } else {
      setDarkTheme(true);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("darkTheme", JSON.stringify(darkTheme));
    const root = document.documentElement;
    if (darkTheme) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkTheme, hydrated]);

  // Keyboard shortcuts: Cmd+K or "/" opens search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      } else if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          (e.target as HTMLElement)?.tagName ?? ""
        )
      ) {
        e.preventDefault();
        setShowSearch(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close search on route change
  useEffect(() => {
    setShowSearch(false);
  }, [router.asPath]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div
        className={`${
          darkTheme ? "dark" : "light"
        } min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200 pb-24 lg:pb-0`}
      >
        <Header
          setDarkTheme={setDarkTheme}
          darkTheme={darkTheme}
          onOpenSearch={() => setShowSearch(true)}
        />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileBottomNav
          onOpenSearch={() => setShowSearch(true)}
          searchOpen={showSearch}
        />
        {showSearch && <SearchArea onClose={() => setShowSearch(false)} />}
      </div>
    </>
  );
};

export default Layout;
