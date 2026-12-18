"use client";

import Link from "next/link";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleIconIcon } from "@/components/icons/logos-google-icon";

export default function SignupPage() {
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

          <form onSubmit={(e) => e.preventDefault()} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label className="font-extralight" htmlFor="username">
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
              <label htmlFor="email">Email address</label>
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
              <label htmlFor="password">Password</label>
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
              Create account
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full h-10 hover:bg-secondary hover:-translate-y-1/12 transition-all"
            >
              <GoogleIconIcon />
              Sign up with Google
            </Button>
          </form>

          <p className="mt-6 text-center text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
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
