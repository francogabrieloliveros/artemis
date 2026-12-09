"use client";

import { useCallback, useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import Link from "next/link";
import Title from "./Title";

export default function Header() {
  const [prevScrollY, setPrevScrollY] = useState(0);
  const [hidden, setHidden] = useState(false);

  const onScroll = useCallback(() => {
    const y = window.scrollY;
    const goingDown = y > prevScrollY;
    setHidden(goingDown && y > 24);
    setPrevScrollY(y);
  }, [prevScrollY]);

  useEffect(() => {
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  return (
    <header
      className={`bg-background fixed rounded-2xl top-1 -translate-x-1/2 left-1/2 lg:w-3/4 w-[90%] z-40 flex h-14 items-center justify-between px-4 shadow-[0_1px_5px_rgb(0,0,0,0.12)] border border-border transition-transform duration-300 ease-in-out ${
        hidden ? "translate-y-[-110%]" : "translate-y-0"
      }`}
    >
      <span className="text-sm font-semibold tracking-tight sm:text-base">
        <Link href="/">
          <Title size={"1rem"} className="translate-y-1" />
        </Link>
      </span>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link href="/login">
          <button className="bg-primary shadow-sm text-white px-3 py-1.5 rounded-xl font-normal hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all">
            Log in
          </button>
        </Link>
      </div>
    </header>
  );
}
