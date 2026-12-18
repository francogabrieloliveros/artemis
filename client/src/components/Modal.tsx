"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 text-foreground backdrop:bg-black/50"
    >
      <div className="relative">
        <div className="flex max-h-[80dvh] w-[clamp(250px,95dvw,382px)] flex-col overflow-y-auto rounded-2xl border bg-background px-5 py-4 transition-[opacity,transform] duration-150 starting:scale-95 starting:opacity-0 motion-reduce:transition-none">
          <h2 id={titleId} className="mb-4 w-full border-b pb-1 text-xl">
            {title}
          </h2>
          {children}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-8 right-1 rounded text-white transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X strokeWidth={1} />
        </button>
      </div>
    </dialog>
  );
}
