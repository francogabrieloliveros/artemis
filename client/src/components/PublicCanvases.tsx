"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { requireUser } from "@/lib/auth-gate";
import { getErrorMessages } from "@/lib/utils";
import { listPublicCanvases } from "@/lib/canvas";
import type { PublicCanvas } from "@/types/canvas/public-canvas";

export default function PublicCanvases() {
  const router = useRouter();
  const [canvases, setCanvases] = useState<PublicCanvas[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listPublicCanvases()
      .then((list) => {
        if (!cancelled) setCanvases(list);
      })
      .catch((e) => {
        if (!cancelled) setError(getErrorMessages(e)[0]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function open(code: string) {
    try {
      const me = await requireUser(router, `/canvas/${code}`);
      if (me) router.push(`/canvas/${code}`);
    } catch (e) {
      setError(getErrorMessages(e)[0]);
    }
  }

  if (error) return <p role="alert">{error}</p>;
  if (!canvases) return <p className="opacity-70">Loading public canvases…</p>;
  if (canvases.length === 0) {
    return (
      <p className="opacity-70">
        No public canvases yet. Create one and turn on Public to list it here.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {canvases.map((c) => (
        <button
          key={c.code}
          onClick={() => open(c.code)}
          className="flex flex-col rounded-2xl border bg-background p-4 text-left shadow-xl transition-all hover:-translate-y-3 hover:bg-secondary"
        >
          <span className="text-2xl">#{c.code}</span>
          <span className="mt-2 font-normal">@{c.username}</span>
          <span className="mt-1 text-sm opacity-70">
            {c.width} × {c.height} px
          </span>
        </button>
      ))}
    </div>
  );
}
