"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Users, ShoppingCart, Store } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products",  label: "Products",  icon: Package },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/orders",    label: "Orders",    icon: ShoppingCart },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-60 shrink-0 flex flex-col min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-xl">
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-md">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight leading-none">Inventory</p>
            <p className="text-xs text-gray-400 mt-0.5">Management System</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
              path.startsWith(href)
                ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-xs text-gray-500 text-center">v1.0.0</p>
      </div>
    </aside>
  );
}
