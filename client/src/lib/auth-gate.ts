import type { useRouter } from "next/navigation";
import { getMe } from "@/lib/auth";
import type { User } from "@/types/user";

type Router = ReturnType<typeof useRouter>;

export async function requireUser(
  router: Router,
  next: string,
): Promise<User | null> {
  const me = await getMe();
  if (!me) router.push(`/login?next=${encodeURIComponent(next)}`);
  return me;
}
