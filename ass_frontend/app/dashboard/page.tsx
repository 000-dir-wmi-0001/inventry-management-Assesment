"use client";
import { useEffect, useState } from "react";
import { api, type DashboardStats, type Product } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import Link from "next/link";
import { Package, Users, ShoppingCart, AlertTriangle, CheckCircle, LucideIcon } from "lucide-react";

const statConfig: {
  key: keyof Pick<DashboardStats, "total_products" | "total_customers" | "total_orders">;
  label: string;
  href: string;
  icon: LucideIcon;
  gradient: string;
  shadow: string;
}[] = [
  { key: "total_products",  label: "Total Products",  href: "/products",  icon: Package,      gradient: "from-blue-500 to-blue-600",      shadow: "shadow-blue-200" },
  { key: "total_customers", label: "Total Customers", href: "/customers", icon: Users,         gradient: "from-violet-500 to-violet-600",   shadow: "shadow-violet-200" },
  { key: "total_orders",    label: "Total Orders",    href: "/orders",    icon: ShoppingCart,  gradient: "from-emerald-500 to-emerald-600", shadow: "shadow-emerald-200" },
];

function StatCard({ label, value, href, icon: Icon, gradient, shadow }: {
  label: string; value: number; href: string; icon: LucideIcon; gradient: string; shadow: string;
}) {
  return (
    <Link href={href} className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 text-white shadow-lg ${shadow} hover:scale-[1.02] transition-transform duration-200`}>
      <div className="absolute right-4 top-4 opacity-20 group-hover:opacity-30 transition-opacity">
        <Icon className="h-16 w-16" />
      </div>
      <p className="text-sm font-medium text-white/80">{label}</p>
      <p className="mt-2 text-4xl font-bold">{value}</p>
      <p className="mt-3 text-xs text-white/60 font-medium">View all →</p>
    </Link>
  );
}

function LowStockRow({ p }: { p: Product }) {
  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50 transition-colors text-sm">
      <td className="py-3 px-5 font-medium text-gray-800">{p.name}</td>
      <td className="py-3 px-5 font-mono text-xs text-gray-400 bg-gray-50">{p.sku}</td>
      <td className="py-3 px-5 text-center">
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
          p.quantity === 0
            ? "bg-red-100 text-red-700 ring-1 ring-red-200"
            : "bg-amber-100 text-amber-700 ring-1 ring-amber-200"
        }`}>
          {p.quantity === 0 ? "Out of stock" : `${p.quantity} left`}
        </span>
      </td>
    </tr>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.dashboard.stats().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-8"><ErrorBanner message={error} /></div>;
  if (!stats) return <div className="p-8"><Spinner /></div>;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back — here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {statConfig.map((s) => (
          <StatCard key={s.key} label={s.label} value={stats[s.key]} href={s.href} icon={s.icon} gradient={s.gradient} shadow={s.shadow} />
        ))}
      </div>

      {stats.low_stock_products.length > 0 ? (
        <div className="rounded-2xl border border-amber-100 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 border-b border-amber-100 bg-amber-50 px-5 py-4">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
            <div>
              <h2 className="font-semibold text-amber-900">Low Stock Alert</h2>
              <p className="text-xs text-amber-600">{stats.low_stock_products.length} product{stats.low_stock_products.length > 1 ? "s" : ""} need restocking (qty ≤ 5)</p>
            </div>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-5 text-left">Product</th>
                <th className="py-2.5 px-5 text-left">SKU</th>
                <th className="py-2.5 px-5 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.low_stock_products.map((p) => <LowStockRow key={p.id} p={p} />)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-medium text-emerald-800">All products are well stocked.</p>
        </div>
      )}
    </div>
  );
}
