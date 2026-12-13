import { useCallback, useState } from "react";
import { FocusCards } from "@/components/ui/focus-cards";
import Lightbox from "@/components/Lightbox";
import { featured, projects } from "@/data/site";

export default function Work() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
      <h2 id="work-title" className="display text-5xl uppercase md:text-6xl">
        Our work
      </h2>

      <article className="mt-10 grid gap-8 border-y border-rule py-10 md:grid-cols-12 md:items-center md:gap-10">
        <img src={featured.image} alt={featured.alt} loading="lazy" className="w-full rounded-xs object-cover md:col-span-5" width="498" height="594" />
        <div className="md:col-span-7 md:pl-4">
          <p className="text-sm font-medium text-muted">Completed {featured.year}</p>
          <h3 className="display mt-2 text-4xl uppercase md:text-5xl">{featured.name}</h3>
          <p className="mt-5 max-w-xl text-lg text-ink-2">{featured.body}</p>
          <a href="#contact" className="mt-8 inline-flex font-semibold text-brand underline-offset-4 hover:underline">
            Planning something similar? Tell us about it →
          </a>
        </div>
      </article>

      <h3 className="mt-14 text-xl font-semibold">More projects</h3>
      <div className="mt-6">
        <FocusCards cards={projects} onOpen={setOpen} />
      </div>

      <Lightbox items={projects} index={open} onChange={setOpen} onClose={close} />
    </section>
  );
}
