import { CompilerErrors } from "@/components/sections/CompilerErrors";
import { Hero } from "@/components/sections/hero/Hero";
import { Learn } from "@/components/sections/Learn";
import { Lists } from "@/components/sections/Lists";
import { Pipeline } from "@/components/sections/Pipeline";
import { Principles } from "@/components/sections/Principles";
import { PythonIdioms } from "@/components/sections/PythonIdioms";
import { Roadmap } from "@/components/sections/Roadmap";
import { Tradeoffs } from "@/components/sections/Tradeoffs";
import { Waitlist } from "@/components/sections/Waitlist";
import { Footer } from "@/components/site/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Principles />
        <Pipeline />
        <PythonIdioms />
        <CompilerErrors />
        <Lists />
        <Tradeoffs />
        <Roadmap />
        <Learn />
        <Waitlist />
      </main>
      <Footer />
    </>
  );
}
