import Header from "@/components/Header";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";

export default function Home() {
  return (
    <div>
      <GradientBackground />
      <Header />
      <main className="mt-20">
        <div className="flex justify-center items-center min-h-[calc(100dvh-5rem)]">
          <Title size="clamp(2.25rem, 10dvw, 7rem)" />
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
