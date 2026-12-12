import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionButton({
  selected,
  onClick,
  emoji,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  emoji?: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left font-bold transition active:scale-[0.99]",
        selected ? "border-brand bg-brand-soft" : "border-line",
      )}
    >
      {emoji && <span className="text-2xl">{emoji}</span>}
      <span className="flex-1">{label}</span>
      <span
        className={cn(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2",
          selected ? "border-brand bg-brand text-white" : "border-line",
        )}
      >
        {selected && <Check className="h-4 w-4" strokeWidth={3} />}
      </span>
    </button>
  );
}
