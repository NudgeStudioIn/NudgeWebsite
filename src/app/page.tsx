import { Contact } from "@/components/Contact/Contact";
import { Hero } from "@/components/Hero/Hero";
import { Process } from "@/components/Process/Process";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { Services } from "@/components/Services/Services";
import { SiteHeader } from "@/components/SiteHeader/SiteHeader";
import { StudioStatement } from "@/components/StudioStatement/StudioStatement";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <StudioStatement />
        <SelectedWork />
        <Services />
        <Process />
        <Contact />
      </main>
    </>
  );
}
