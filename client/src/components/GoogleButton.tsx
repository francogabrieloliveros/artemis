"use client";

import { googleLoginUrl } from "@/lib/auth";
import { Button } from "./ui/button";
import { GoogleIconIcon } from "./icons/logos-google-icon";

export function GoogleButton({ next = "/" }: { next?: string }) {
  const handleGoogle = () => {
    window.location.href = googleLoginUrl(`${window.location.origin}${next}`);
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full hover:-translate-y-1/12 transition-all"
      onClick={handleGoogle}
    >
      <GoogleIconIcon />
      Sign in with Google
    </Button>
  );
}
