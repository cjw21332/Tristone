import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/** Native <dialog> lightbox: focus trap, Esc, backdrop click; transitions.dev modal motion. */
export default function Lightbox({ items, index, onChange, onClose }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const item = index === null ? null : items[index];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) {
      d.showModal();
      requestAnimationFrame(() => setShown(true));
    }
    if (!item) {
      setShown(false); // also after Esc, which closes the dialog natively
      if (d.open) d.close();
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") onChange((index + 1) % items.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, index, items.length, onChange]);

  return (
    <dialog
      ref={ref}
      className="lightbox m-auto max-h-none max-w-none bg-transparent p-0 text-white"
      aria-label={item ? item.title : "Project image"}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {item && (
        <div className={`t-modal ${shown ? "is-open" : ""} flex w-[min(92vw,960px)] flex-col`}>
          <img src={item.image} alt={item.alt} className="max-h-[78vh] w-full rounded-xs object-contain" />
          <div className="mt-4 flex items-center justify-between gap-4">
            <p>
              <span className="font-semibold">{item.title}</span>
              <span className="ml-3 text-white/70">{item.kind}</span>
            </p>
            <div className="flex items-center gap-1">
              <span className="mr-2 text-sm tabular-nums text-white/70">
                {index + 1} / {items.length}
              </span>
              <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xs hover:bg-white/10" aria-label="Previous image" onClick={() => onChange((index - 1 + items.length) % items.length)}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xs hover:bg-white/10" aria-label="Next image" onClick={() => onChange((index + 1) % items.length)}>
                <ChevronRight className="h-5 w-5" />
              </button>
              <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xs hover:bg-white/10" aria-label="Close" onClick={onClose} autoFocus>
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
