"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import CanvasView from "./_components/CanvasView";
import { useCanvas } from "./_hooks/useCanvas";
import { Suspense } from "react";
import { getMe } from "@/lib/auth";

function Message({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-background">
      <p className="text-lg font-medium">{title}</p>
      {children}
    </div>
  );
}

export function CanvasGate() {
  const state = useCanvas();
  const router = useRouter();
  const pathname = usePathname();
  const [isOwner, setIsOwner] = useState<boolean>(false);

  useEffect(() => {
    if (state.status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [state.status, router, pathname]);

  const ownerId = (state as { config?: { ownerId?: string } }).config?.ownerId;
  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    getMe().then((me) => {
      if (active) setIsOwner(ownerId === me?.id);
    });
    return () => {
      active = false;
    };
  }, [ownerId]);

  switch (state.status) {
    case "loading":
      return <Message title="Loading canvas…" />;
    case "unauthenticated":
      return <Message title="Redirecting to login…" />;
    case "not-found":
      return (
        <Message title="Canvas not found">
          <Link href="/" className="underline">
            Back to home
          </Link>
        </Message>
      );
    case "error":
      return (
        <Message title="Something went wrong">
          <button
            className="underline"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </Message>
      );
    case "ready":
      return (
        <CanvasView
          initialConfig={state.config}
          initialStrokes={state.strokes}
          isOwner={isOwner}
        />
      );
  }
}

export default function CanvasPage() {
  return (
    <Suspense fallback={<Message title="Loading canvas…" />}>
      <CanvasGate />
    </Suspense>
  );
}
