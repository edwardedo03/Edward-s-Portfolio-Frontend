"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

type ThemeShellProps = {
  currentPage: string;
  children: ReactNode;
};

export default function ThemeShell({ currentPage, children }: ThemeShellProps) {
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const navList = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/project" },
    { name: "Certificates", href: "/certificate" },
  ];

  useEffect(() => {
    queueMicrotask(() =>
      setIsDarkTheme(window.localStorage.getItem("portfolio-theme") === "dark"),
    );
  }, []);

  const toggleTheme = () => {
    const nextTheme = !isDarkTheme;
    setIsDarkTheme(nextTheme);
    window.localStorage.setItem(
      "portfolio-theme",
      nextTheme ? "dark" : "light",
    );
  };

  return (
    <main
      data-theme={isDarkTheme ? "dark" : "light"}
      className="theme-page relative isolate min-h-screen"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[.12] [background-image:linear-gradient(#aab49a_1px,transparent_1px),linear-gradient(90deg,#aab49a_1px,transparent_1px)] [background-size:32px_32px] hero-grid"
        style={{
          maskImage: `linear-gradient(to right, black 0%, black 5%, transparent 15%, transparent 85%, black 95%, black 100%), linear-gradient(to bottom, black 0%, black 20%, transparent 25%, transparent 85%, black 95%, black 100%)`,
          maskComposite: "add",
          WebkitMaskImage: `linear-gradient(to right, black 0%, black 10%, transparent 15%, transparent 85%, black 90%, black 100%), linear-gradient(to bottom, black 0%, black 15%, transparent 20%, transparent 85%, black 90%, black 100%)`,
          WebkitMaskComposite: "source-over",
        }}
      />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <Link
          href="/"
          className="shrink-0 text-lg font-semibold tracking-tight"
        >
          Edward<span className="theme-accent-text">.</span>
        </Link>
        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-6 text-md theme-muted transition-colors duration-300 sm:flex px-2 sm:px-3">
            {navList
              .filter((nav) => nav.name !== currentPage)
              .map((nav) => (
                <Link
                  key={nav.name}
                  href={nav.href}
                  className={`transition theme-hover ${
                    currentPage === nav.name ? "font-semibold" : ""
                  }`}
                >
                  {nav.name}
                </Link>
              ))}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDarkTheme ? "Aktifkan tema terang" : "Aktifkan tema gelap"
            }
            aria-pressed={isDarkTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full border theme-border theme-toggle transition hover:scale-105 cursor-pointer"
            title={isDarkTheme ? "Light Mode" : "Dark Mode"}
          >
            <span aria-hidden="true">{isDarkTheme ? "☀" : "☾"}</span>
          </button>
        </div>
      </header>
      <div className="relative z-10">{children}</div>
    </main>
  );
}
