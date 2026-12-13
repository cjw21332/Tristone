import { useEffect, useRef, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { company, nav } from "@/data/site";

const CLOSE_MS = 150; // --dropdown-close-dur

export default function Header() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState(""); // "" | "is-open" | "is-closing"
  const panel = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (open) {
      setPhase("is-open");
      return;
    }
    if (!phase) return;
    setPhase("is-closing");
    const t = setTimeout(() => setPhase(""), CLOSE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to open/close
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onClick = (e) => !panel.current?.contains(e.target) && !button.current?.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="shrink-0" aria-label={`${company.name} — home`}>
          <img src="/brand/logo-dark.png" alt="" className="h-9 w-auto" width="160" height="44" />
        </a>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-8 md:flex">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="text-[15px] font-medium text-ink-2 hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>

        <a href={company.phoneHref} className="ml-auto hidden items-center gap-2 text-[15px] font-semibold text-ink lg:ml-0 lg:flex">
          <Phone className="h-4 w-4 text-brand" aria-hidden="true" />
          {company.phone}
        </a>
        <a href="#contact" className="btn-primary hidden h-10 px-5 md:inline-flex">
          Request a quote
        </a>

        <button
          ref={button}
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xs text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        ref={panel}
        hidden={!phase}
        className={`t-dropdown ${phase} absolute inset-x-3 top-[calc(100%+6px)] rounded-xs border border-rule bg-paper p-2 shadow-lg md:hidden`}
      >
        <nav aria-label="Mobile">
          {nav.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xs px-4 py-3 text-lg font-medium hover:bg-paper-2">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="mt-2 grid gap-2 border-t border-rule p-2 pt-4">
          <a href={company.phoneHref} className="btn-ghost-dark">
            <Phone className="h-4 w-4" aria-hidden="true" /> {company.phone}
          </a>
          <a href="#contact" onClick={() => setOpen(false)} className="btn-primary">
            Request a quote
          </a>
        </div>
      </div>
    </header>
  );
}
