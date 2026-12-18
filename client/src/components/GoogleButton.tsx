"use client";

import { googleLoginUrl } from "@/lib/auth";
import { Button } from "./ui/button";
import { GoogleIconIcon } from "./icons/logos-google-icon";

export function GoogleButton() {
  const handleGoogle = () => {
    window.location.href = googleLoginUrl(`${window.location.origin}/`);
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogle}
    >
      <GoogleIconIcon />
      Sign in with Google
    </Button>
  );
}
