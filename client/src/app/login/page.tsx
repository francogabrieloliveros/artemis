import Link from "next/link";
import GradientBackground from "@/components/GradientBackground";
import Header from "@/components/Header";

export default function LoginPage() {
  return (
    <div>
      <GradientBackground />
      <Header />
      <main className="mt-20">
        this is the login page
        <br />
        <Link href="/signup">
          <button>signup</button>
        </Link>
      </main>
    </div>
  );
}
