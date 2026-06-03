"use client";
import { X, CheckCircle, AlertCircle } from "lucide-react";

type Props = { message: string; onClose: () => void; type?: "success" | "error" };

export function Toast({ message, onClose, type = "success" }: Props) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-2xl text-white ${type === "success" ? "bg-gray-900" : "bg-red-600"}`}>
      {type === "success"
        ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
        : <AlertCircle className="h-4 w-4 text-white shrink-0" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-white/60 hover:text-white transition-colors">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
