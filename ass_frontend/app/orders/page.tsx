"use client";
import { useEffect, useState, useCallback } from "react";
import { api, type Order, type Customer, type Product } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Pagination } from "@/components/ui/Pagination";
import { Toast } from "@/components/ui/Toast";
import { Plus, Trash2, ShoppingCart, ChevronDown, ChevronUp, X } from "lucide-react";

const LIMIT = 20;
type LineItem = { product_id: string; quantity: string };

export default function OrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<LineItem[]>([{ product_id: "", quantity: "1" }]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.orders.list({ skip: (page - 1) * LIMIT, limit: LIMIT });
      setItems(data.items);
      setTotal(data.total);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const openForm = async () => {
    setFormError(null);
    setCustomerId("");
    setLines([{ product_id: "", quantity: "1" }]);
    const [c, p] = await Promise.all([api.customers.list({ limit: 100 }), api.products.list({ limit: 100 })]);
    setCustomers(c.items);
    setProducts(p.items);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const validLines = lines.filter((l) => l.product_id && Number(l.quantity) > 0);
      if (!validLines.length) throw new Error("Add at least one item");
      await api.orders.create({
        customer_id: Number(customerId),
        items: validLines.map((l) => ({ product_id: Number(l.product_id), quantity: Number(l.quantity) })),
      });
      setToast({ msg: "Order placed successfully", type: "success" });
      setShowForm(false);
      load();
    } catch (e: unknown) {
      setFormError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this order?")) return;
    try {
      await api.orders.delete(id);
      setToast({ msg: "Order deleted", type: "success" });
      load();
    } catch (e: unknown) {
      setToast({ msg: e instanceof Error ? e.message : "Error", type: "error" });
    }
  };

  const setLine = (i: number, field: keyof LineItem, val: string) =>
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: val } : l)));

  return (
    <div className="p-8 space-y-6">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} order{total !== 1 ? "s" : ""} total</p>
        </div>
        <button onClick={openForm} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition-colors">
          <Plus className="h-4 w-4" /> New Order
        </button>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? <Spinner /> : (
        <>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider border-b border-gray-100">
                <tr>
                  {["Order", "Customer", "Items", "Total", "Date", "Actions"].map((h) => (
                    <th key={h} className="py-3 px-5 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">
                    <ShoppingCart className="h-10 w-10 mx-auto mb-2 text-gray-200" />
                    No orders yet
                  </td></tr>
                )}
                {items.map((o) => (
                  <>
                    <tr
                      key={o.id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                    >
                      <td className="py-3.5 px-5">
                        <span className="font-mono text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-md">#{o.id}</span>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-gray-800">{o.customer.full_name}</td>
                      <td className="py-3.5 px-5 text-gray-500">{o.items.length} item{o.items.length !== 1 ? "s" : ""}</td>
                      <td className="py-3.5 px-5 font-bold text-emerald-700">${o.total_amount}</td>
                      <td className="py-3.5 px-5 text-gray-400 text-xs">{new Date(o.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          {expanded === o.id
                            ? <ChevronUp className="h-4 w-4 text-gray-400" />
                            : <ChevronDown className="h-4 w-4 text-gray-400" />}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(o.id); }}
                            className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expanded === o.id && (
                      <tr key={`${o.id}-detail`}>
                        <td colSpan={6} className="bg-emerald-50 border-t border-emerald-100 px-8 py-4">
                          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Order Items</p>
                          <div className="space-y-1.5">
                            {o.items.map((item) => (
                              <div key={item.id} className="flex items-center gap-3 text-sm">
                                <span className="font-medium text-gray-700 w-48">{item.product.name}</span>
                                <span className="text-gray-400">×{item.quantity}</span>
                                <span className="text-gray-500">@ ${item.unit_price}</span>
                                <span className="ml-auto font-semibold text-emerald-700">
                                  ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={page} total={total} limit={LIMIT} onChange={setPage} />
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">New Order</h2>
              <p className="text-sm text-gray-400 mt-0.5">Select a customer and add products</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</label>
                <select required className="input mt-1" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  <option value="">Select customer…</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Products</label>
                <div className="mt-1 space-y-2">
                  {lines.map((line, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <select required className="input flex-1" value={line.product_id} onChange={(e) => setLine(i, "product_id", e.target.value)}>
                        <option value="">Select product…</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>{p.name} — ${p.price} (stock: {p.quantity})</option>
                        ))}
                      </select>
                      <input
                        required type="number" min="1" className="input w-20 text-center"
                        placeholder="Qty" value={line.quantity}
                        onChange={(e) => setLine(i, "quantity", e.target.value)}
                      />
                      {lines.length > 1 && (
                        <button type="button" onClick={() => setLines((l) => l.filter((_, idx) => idx !== i))}
                          className="text-gray-400 hover:text-red-500 transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => setLines((l) => [...l, { product_id: "", quantity: "1" }])}
                    className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-800 transition-colors">
                    <Plus className="h-3.5 w-3.5" /> Add another item
                  </button>
                </div>
              </div>

              {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                  {submitting ? "Placing…" : "Place Order"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
