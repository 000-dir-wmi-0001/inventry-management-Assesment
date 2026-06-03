import { AlertTriangle } from "lucide-react";

type Props = { message: string };
export function ErrorBanner({ message }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
      {message}
    </div>
  );
}
