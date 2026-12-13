"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const x = async () => setMounted(true);
    x();
  }, []);

  if (!mounted) return <div className="h-9 w-9" />;

  const isDark = resolvedTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`p-1.5 rounded-xl hover:bg-secondary hover:shadow-sm transition-all ${className}`}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <Sun strokeWidth={1} className="active:scale-80 transition-transform" />
      ) : (
        <Moon
          strokeWidth={1}
          className="active:scale-80 transition-transform"
        />
      )}
    </button>
  );
}
