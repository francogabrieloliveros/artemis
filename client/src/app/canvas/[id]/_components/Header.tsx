"use client";

import Link from "next/link";
import Title from "@/components/Title";
import { Settings } from "lucide-react";

export default function Header({ showSettings }: { showSettings: () => void }) {
  return (
    <header className="top-1 items-center fixed h-14 flex justify-between left-4 px-2 z-50 gap-2 bg-background py-2 rounded-xl">
      <Link className="translate-y-1" href="/">
        <Title size={1} />
      </Link>
      <button
        className="hover:bg-secondary p-1.5 rounded-xl transition-colors cursor-pointer"
        onClick={showSettings}
      >
        <Settings
          strokeWidth={1}
          className="active:scale-80 transition-transform"
        />
      </button>
    </header>
  );
}
