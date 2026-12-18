"use client";

import Link from "next/link";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/auth";
import { getErrorMessages } from "@/lib/utils";
import { safeNextPath, withNext } from "@/lib/next-path";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SubmitEvent } from "react";
import { toast } from "sonner";
import { GoogleButton } from "@/components/GoogleButton";

export default function LoginPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const next = safeNextPath(useSearchParams().get("next"));

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);

    const form = new FormData(e.currentTarget);
    try {
      await login({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      router.push(next);
    } catch (error) {
      getErrorMessages(error).forEach((message) => toast.error(message));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <GradientBackground />

      <main className="relative z-10 flex min-h-screen w-full items-center justify-center border-r bg-background px-6 py-12 md:w-1/2">
        <div className="w-full max-w-sm">
          <Title size={2} />

          <h1 className="mt-12 text-3xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-sm">Sign in to join or create a canvas.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm">
                Email address
              </label>
              <Input
                className="h-10"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm">
                Password
              </label>
              <Input
                className="h-10"
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>

            <Button
              type="submit"
              className="mt-10 w-full bg-primary text-white h-10 hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all"
            >
              {pending ? "Logging in..." : "Log in"}
            </Button>

            <GoogleButton next={next} />
          </form>

          <p className="mt-6 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href={withNext("/signup", next)}
              className="font-medium underline underline-offset-4"
            >
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
