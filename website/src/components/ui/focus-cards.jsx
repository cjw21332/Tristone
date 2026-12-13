// Adapted from Aceternity UI "Focus Cards" (ui.aceternity.com/components/focus-cards):
// buttons instead of divs (keyboard + lightbox), captions always visible below the image instead of
// hover-only gradient text, and focus-within triggers the same dimming as hover.
import { memo, useState } from "react";
import { cn } from "@/lib/utils";

const Card = memo(function Card({ card, index, hovered, setHovered, onOpen }) {
  return (
    <li
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(index)}
      onBlur={() => setHovered(null)}
      className={cn(
        "transition-[filter,opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        hovered !== null && hovered !== index && "opacity-60 blur-[2px] scale-[0.985]",
      )}
    >
      <button type="button" onClick={() => onOpen(index)} className="group block w-full text-left" aria-label={`View larger: ${card.title}`}>
        <span className="block overflow-hidden rounded-xs bg-paper-2">
          <img src={card.image} alt={card.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </span>
        <span className="mt-3 flex items-baseline justify-between gap-3">
          <span className="font-semibold group-hover:underline group-hover:underline-offset-4">{card.title}</span>
          <span className="shrink-0 text-sm text-muted">{card.kind}</span>
        </span>
      </button>
    </li>
  );
});

export function FocusCards({ cards, onOpen }) {
  const [hovered, setHovered] = useState(null);
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
      {cards.map((card, index) => (
        <Card key={card.image} card={card} index={index} hovered={hovered} setHovered={setHovered} onOpen={onOpen} />
      ))}
    </ul>
  );
}
