import { ArrowRight } from "lucide-react";
import { company, services } from "@/data/site";

export default function Hero() {
  return (
    <section id="top" className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-10 sm:px-8 md:grid-cols-12 md:gap-8 md:pb-20 md:pt-16">
        <div className="flex flex-col md:col-span-6 md:pt-6 lg:col-span-5">
          <h1 className="display text-[3.4rem] uppercase sm:text-7xl lg:text-[5.5rem]">
            We build and renovate homes<span className="text-brand">.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-2">
            {company.name} handles residential and commercial projects from planning and permits through structural work, finishing and handover.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="btn-primary">
              Request a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#work" className="btn-ghost-dark">
              See our work
            </a>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-6 text-sm">
            <div>
              <dt className="text-muted">Services</dt>
              <dd className="mt-0.5 font-medium">{services.map((s) => s.name).join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted">Office</dt>
              <dd className="mt-0.5 font-medium">Quezon City, Metro Manila</dd>
              <dd className="text-muted">{company.hours}</dd>
            </div>
          </dl>
        </div>

        <figure className="md:col-span-6 lg:col-span-7">
          <img
            src="/images/projects/residence-balcony.jpg"
            alt="White two-storey house with a glass balcony, stone gate pillars and a steel gate"
            className="aspect-[4/3] w-full rounded-xs object-cover md:aspect-auto md:h-full md:max-h-[640px]"
            width="476"
            height="357"
            fetchPriority="high"
          />
          <figcaption className="mt-2 text-sm text-muted">Two-storey residence</figcaption>
        </figure>
      </div>
    </section>
  );
}
