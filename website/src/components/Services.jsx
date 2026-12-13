import { services } from "@/data/site";

export default function Services({ onPick }) {
  return (
    <section id="services" aria-labelledby="services-title" className="bg-steel text-paper">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="services-title" className="display text-5xl uppercase md:col-span-5 md:text-6xl">
            What we do
          </h2>
          <p className="max-w-lg text-lg text-paper/75 md:col-span-7 md:pt-2">
            One team for the whole job, from the first site visit to handover. Pick a service to start an inquiry with it filled in.
          </p>
        </div>

        <ul className="mt-12 grid border-t border-white/15 md:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.name} className={`border-b border-white/15 py-8 md:py-10 ${i % 2 === 0 ? "md:border-r md:pr-10" : "md:pl-10"}`}>
              <h3 className="display text-3xl uppercase">{s.name}</h3>
              <p className="mt-1 text-sm font-medium text-paper/60">{s.scope}</p>
              <p className="mt-4 max-w-md text-paper/85">{s.body}</p>
              <a
                href="#contact"
                onClick={() => onPick(s.name)}
                className="mt-6 inline-flex text-[15px] font-semibold text-white underline decoration-brand decoration-2 underline-offset-[6px] hover:decoration-white"
              >
                Ask about {s.name.toLowerCase()}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
