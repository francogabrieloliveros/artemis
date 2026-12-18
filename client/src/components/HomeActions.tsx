"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import Modal from "@/components/Modal";
import { Switch } from "@/components/ui/switch";
import { requireUser } from "@/lib/auth-gate";
import { getErrorMessages } from "@/lib/utils";
import {
  CANVAS_CODE_REGEX,
  createCanvas,
  getCanvas,
  normalizeCode,
} from "@/lib/canvas";

type Popup = "create" | "join" | null;

const inputClass =
  "w-full rounded-sm border bg-background px-2 py-1 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";
const submitClass =
  "rounded-lg bg-primary px-5 py-1 text-sm text-background transition-all hover:bg-[#763FE9] active:scale-95 disabled:opacity-60";

function Errors({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <div role="alert" className="text-sm text-red-500">
      {messages.map((m) => (
        <p key={m}>{m}</p>
      ))}
    </div>
  );
}

function CreateForm({ ownerId }: { ownerId: string }) {
  const router = useRouter();
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [isPublic, setIsPublic] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const w = Number(width);
    const h = Number(height);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1) {
      setErrors(["Width and height must be whole numbers greater than 0."]);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      const canvas = await createCanvas({
        owner_id: ownerId,
        width: w,
        height: h,
        is_public: isPublic,
      });
      router.push(`/canvas/${canvas.code}`);
    } catch (error) {
      setErrors(getErrorMessages(error));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <span className="text-xs">Dimension</span>
        <div className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-2">
          <label htmlFor="canvas-width">Width</label>
          <div className="flex items-center">
            <input
              id="canvas-width"
              type="number"
              inputMode="numeric"
              min={1}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className={inputClass}
            />
            <span className="ml-2">px</span>
          </div>
          <label htmlFor="canvas-height">Height</label>
          <div className="flex items-center">
            <input
              id="canvas-height"
              type="number"
              inputMode="numeric"
              min={1}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className={inputClass}
            />
            <span className="ml-2">px</span>
          </div>
        </div>
      </div>

      <div>
        <span className="text-xs">Permissions</span>
        <div className="flex items-center justify-between">
          <label htmlFor="canvas-public">Public canvas</label>
          <Switch
            id="canvas-public"
            checked={isPublic}
            onCheckedChange={setIsPublic}
          />
        </div>
        <p className="mt-1 text-xs opacity-70">
          Lists the canvas on the home page. Anyone with the code can join
          either way.
        </p>
      </div>

      <Errors messages={errors} />

      <div className="flex justify-end">
        <button type="submit" disabled={submitting} className={submitClass}>
          {submitting ? "Creating…" : "Create canvas"}
        </button>
      </div>
    </form>
  );
}

function JoinForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const normalized = normalizeCode(code);
    if (!CANVAS_CODE_REGEX.test(normalized)) {
      setErrors(["Enter the 7-character code: letters A–Z and numbers 0–9."]);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      const canvas = await getCanvas(normalized);
      if (!canvas) {
        setErrors([
          `No canvas has the code ${normalized}. Check it and try again.`,
        ]);
        setSubmitting(false);
        return;
      }
      router.push(`/canvas/${canvas.code}`);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setErrors([
          `No canvas has the code ${normalized}. Check it and try again.`,
        ]);
      } else if (isAxiosError(error) && error.response?.status === 401) {
        router.push(`/login?next=${encodeURIComponent("/")}`);
        return;
      } else {
        setErrors(getErrorMessages(error));
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="canvas-code" className="text-xs">
          Canvas code
        </label>
        <input
          id="canvas-code"
          type="text"
          value={code}
          maxLength={7}
          autoComplete="off"
          spellCheck={false}
          placeholder="L34ABF0"
          onChange={(e) =>
            setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
          }
          className="w-full rounded-sm border bg-background px-2 py-1 text-2xl tracking-widest"
        />
      </div>

      <Errors messages={errors} />

      <div className="flex justify-end">
        <button type="submit" disabled={submitting} className={submitClass}>
          {submitting ? "Joining…" : "Join canvas"}
        </button>
      </div>
    </form>
  );
}

export default function HomeActions() {
  const router = useRouter();
  const [popup, setPopup] = useState<Popup>(null);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function open(kind: Exclude<Popup, null>) {
    setChecking(true);
    setNotice(null);
    try {
      const me = await requireUser(router, "/");
      if (!me) return; // guest: already sent to login
      setOwnerId(me.id);
      setPopup(kind);
    } catch (error) {
      setNotice(getErrorMessages(error)[0]);
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <div className="mt-10 flex w-50 flex-col gap-2">
        <button
          onClick={() => open("create")}
          disabled={checking}
          className="rounded-xl bg-primary py-1.5 text-white shadow-sm transition-all hover:-translate-y-1/12 hover:bg-[#763FE9] disabled:opacity-60"
        >
          Create canvas
        </button>
        <button
          onClick={() => open("join")}
          disabled={checking}
          className="rounded-xl border bg-background py-1.5 text-foreground shadow-sm transition-all hover:-translate-y-1/12 hover:bg-secondary disabled:opacity-60"
        >
          Join canvas
        </button>
        {notice && (
          <p role="alert" className="text-center text-sm text-red-500">
            {notice}
          </p>
        )}
      </div>

      {popup === "create" && ownerId && (
        <Modal title="Create canvas" onClose={() => setPopup(null)}>
          <CreateForm ownerId={ownerId} />
        </Modal>
      )}
      {popup === "join" && (
        <Modal title="Join canvas" onClose={() => setPopup(null)}>
          <JoinForm />
        </Modal>
      )}
    </>
  );
}
