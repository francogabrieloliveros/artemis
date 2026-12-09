import Header from "@/components/Header";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";

export default function Home() {
  return (
    <div>
      <GradientBackground />
      <Header />
      <main className="mt-20">
        <div className="flex flex-col justify-center items-center min-h-[calc(100dvh-5rem)]">
          <Title size="clamp(2.25rem, 10dvw, 7rem)" />
          <div className="flex flex-col mt-10 gap-2 w-50">
            <button className="bg-primary shadow-sm text-white py-1.5 rounded-xl hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all">
              Create canvas
            </button>
            <button className="bg-background shadow-sm text-foreground py-1.5 rounded-xl border hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all">
              Join canvas
            </button>
          </div>
        </div>
        <div className="h-dvh font-sans">
          <span className="font-heading">agamtoh</span>
          <br />
          <span className="font-sans">light</span>
          <br />
          <span>inter</span>
        </div>
        <div className="h-dvh">tite</div>
      </main>
    </div>
  );
}
