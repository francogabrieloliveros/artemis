"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import CanvasView from "./_components/CanvasView";
import { useCanvas } from "./_hooks/useCanvas";
import { Suspense } from "react";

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

  useEffect(() => {
    if (state.status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [state.status, router, pathname]);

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
      return <CanvasView initialConfig={state.config} />;
  }
}

export default function CanvasPage() {
  return (
    <Suspense fallback={<Message title="Loading canvas…" />}>
      <CanvasGate />
    </Suspense>
  );
}
