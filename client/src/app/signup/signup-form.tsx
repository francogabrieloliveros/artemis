"use client";

import Link from "next/link";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SubmitEvent, useState } from "react";
import { safeNextPath, withNext } from "@/lib/next-path";
import { useRouter, useSearchParams } from "next/navigation";
import { signUp } from "@/lib/auth";
import { getErrorMessages } from "@/lib/utils";
import { toast } from "sonner";
import { GoogleButton } from "@/components/GoogleButton";

export default function SignupPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const next = safeNextPath(useSearchParams().get("next"));

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);

    const form = new FormData(e.currentTarget);
    try {
      const user = await signUp({
        username: String(form.get("username")),
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      toast.success(`Account created. Welcome, ${user.username}`);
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
            Create your account
          </h1>
          <p className="mt-2 text-sm">Sign up to join or create a canvas.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            <div className="space-y-2">
              <label className="text-sm" htmlFor="username">
                Username
              </label>
              <Input
                className="h-10"
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
              />
            </div>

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
                autoComplete="new-password"
                required
              />
            </div>

            <Button
              type="submit"
              className="mt-10 w-full bg-primary text-white h-10 hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all"
            >
              {pending ? "Creating..." : "Create account"}
            </Button>

            <GoogleButton next={next} />
          </form>

          <p className="mt-6 text-center text-sm">
            Already have an account?{" "}
            <Link
              href={withNext("/login", next)}
              className="font-medium underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
