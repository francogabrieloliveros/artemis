"use client";

import Icon from "@/assets/Icon";

interface TitleProps {
  size?: number | string;
  className?: string;
}

export default function Title({ size = 5, className = "" }: TitleProps) {
  const fontSize = typeof size === "number" ? `${size}rem` : size;

  return (
    <div
      aria-label="Artemis"
      style={{ fontSize }}
      className={`translate-x-[-0.5em] leading-none select-none ${className}`}
    >
      <Icon className="translate-x-[10%]" />
      <span className="sr-only">A</span>
      <span className="font-heading" aria-hidden="true">
        rt
      </span>
      <span className="font-semibold italic" aria-hidden="true">
        emis
      </span>
    </div>
  );
}
