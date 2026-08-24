import { Hero } from "@/components/Hero";
import { SubmissionForm } from "@/components/SubmissionForm";
import { TrustBar } from "@/components/TrustBar";
import { isFormEnabled } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <section id="formulaire" className="mx-auto max-w-xl px-5 pb-20 pt-2 sm:px-8 sm:pb-28">
        <SubmissionForm formEnabled={isFormEnabled()} />
      </section>
    </>
  );
}
