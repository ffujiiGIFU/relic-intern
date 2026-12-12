import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export function Header({ back, title }: { back?: string; title?: string }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-base/95 px-2 backdrop-blur">
      {back ? (
        <button
          onClick={() => navigate(back)}
          className="grid h-11 w-11 place-items-center rounded-full hover:bg-brand-soft"
          aria-label="戻る"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      ) : (
        <span className="w-2" />
      )}
      {title ? (
        <h1 className="text-lg font-bold">{title}</h1>
      ) : (
        <Link to="/" className="text-lg font-bold text-brand">
          Life Assist<span className="ml-1 text-sm font-medium text-muted">（仮）</span>
        </Link>
      )}
    </header>
  );
}
