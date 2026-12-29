import { Classifieds, FieldIndex, HomeSearch } from "@/components/home";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8">
      <section className="border-b border-ink pb-12 pt-12 md:pt-16">
        <h1 className="text-[clamp(3.2rem,11.5vw,10rem)] font-black leading-[0.84] tracking-[-0.065em]">Jobs that say what they pay</h1>
        <HomeSearch />
      </section>
      <Classifieds />
      <FieldIndex />
      <section className="mt-20 grid gap-6 bg-ink p-7 text-white md:grid-cols-[1.4fr_1fr] md:items-end md:p-12">
        <div>
          <h2 className="text-4xl md:text-6xl">Hiring? See everyone on one board.</h2>
          <p className="mt-4 max-w-xl text-lg text-white/80">Post a job, move people from applied to hired, and keep notes your candidates never see.</p>
        </div>
        <div className="md:justify-self-end"><ButtonLink href="/recruiter/">Open the recruiter workspace</ButtonLink></div>
      </section>
    </div>
  );
}
