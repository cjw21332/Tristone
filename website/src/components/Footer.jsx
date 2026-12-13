import { company, nav } from "@/data/site";

export default function Footer() {
  return (
    <footer className="bg-steel text-paper/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <img src="/brand/logo-light.png" alt={company.name} className="h-12 w-auto" />
          <p className="mt-4 max-w-xs text-sm">{company.address}</p>
        </div>
        <nav aria-label="Footer" className="flex gap-8 text-[15px]">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="text-sm md:text-right">
          <a href={company.phoneHref} className="block font-semibold text-white hover:underline">
            {company.phone}
          </a>
          <a href={`mailto:${company.email}`} className="block hover:underline">
            {company.email}
          </a>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-paper/60">
        © {new Date().getFullYear()} {company.name}. All rights reserved.
      </p>
    </footer>
  );
}
