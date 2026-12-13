import Header from "@/components/Header";
import GradientBackground from "@/components/GradientBackground";
import Title from "@/components/Title";
import Image from "next/image";

import placeholder from "../assets/placeholder_image.jpg";
const canvasCard = (
  <div className="flex flex-col pb-3 bg-background rounded-2xl border shadow-xl hover:-translate-y-3 hover:bg-secondary transition-all">
    <div className="flex items-center justify-center w-full h-52 rounded-t-2xl overflow-hidden">
      <Image src={placeholder} alt="Canvas preview" className="w-full h-auto" />
    </div>
    <span className="font-normal ml-2 mt-2">@sussybaka</span>
    <span className="text-sm ml-2 mt-1">#TFFA39A</span>
  </div>
);

export default function Home() {
  return (
    <div>
      <GradientBackground />
      <Header />

      <main className="mt-20 mb-80">
        <section className="flex flex-col justify-center items-center min-h-[calc(100dvh-5rem)]">
          <Title size="clamp(2.25rem, 10dvw, 7rem)" />
          <div className="flex flex-col mt-10 gap-2 w-50">
            <button className="bg-primary shadow-sm text-white py-1.5 rounded-xl hover:bg-[#763FE9] hover:-translate-y-1/12 transition-all">
              Create canvas
            </button>
            <button className="bg-background shadow-sm text-foreground py-1.5 rounded-xl border hover:bg-secondary hover:-translate-y-1/12 transition-all">
              Join canvas
            </button>
          </div>
        </section>

        <section className="lg:w-3/4 w-[90%] mx-auto">
          <h2 className="text-2xl mb-8">Recently opened</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 5 }, (_, _x) => canvasCard)}
          </div>
        </section>

        <section className="lg:w-3/4 w-[90%] mx-auto mt-40">
          <h2 className="text-2xl mb-8">Public canvases</h2>
          <div className="grid grid-cols-1  sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 5 }, (_, _x) => canvasCard)}
          </div>
        </section>
      </main>
    </div>
  );
}
