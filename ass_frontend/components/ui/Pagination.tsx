import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { current: number; total: number; limit: number; onChange: (page: number) => void };

export function Pagination({ current, total, limit, onChange }: Props) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-xs text-gray-400">
        Showing {Math.min((current - 1) * limit + 1, total)}–{Math.min(current * limit, total)} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button
          disabled={current === 1}
          onClick={() => onChange(current - 1)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-30 hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="text-sm font-medium text-gray-700 px-2">{current} / {pages}</span>
        <button
          disabled={current === pages}
          onClick={() => onChange(current + 1)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-30 hover:bg-gray-50 transition-colors"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
