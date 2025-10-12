// src/components/Navbar.tsx
"use client";

import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useState, useEffect, useRef } from "react";

export default function Navbar({ user }: { user?: { name?: string | null } }) {
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Mark component as mounted (fix hydration issues)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <nav className="flex justify-between items-center px-4 sm:px-6 h-12 bg-background border-b border-border">
      {/* Left: Logo */}
      <div className="text-lg font-semibold tracking-wide">Mian Gee</div>

      {/* Right: Theme toggle + user menu */}
      <div className="flex items-center gap-4 relative">
        {/* Theme toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-1 rounded hover:bg-accent transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "🌙" : "☀️"}
          </button>
        )}

        {/* User Avatar + Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium hover:ring-2 hover:ring-primary transition"
          >
            {user?.name?.[0]?.toUpperCase() ?? "U"}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-popover border border-border rounded-md shadow-lg p-2 z-10 transition transform origin-top-right animate-in fade-in zoom-in duration-150">
              <p className="px-2 py-1 text-sm text-muted-foreground border-b border-border">
                {user?.name ?? "User"}
              </p>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full text-left px-2 py-1 text-sm rounded hover:bg-red-500 hover:text-white transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
