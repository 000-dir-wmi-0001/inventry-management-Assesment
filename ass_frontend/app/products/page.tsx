"use client";
import { useEffect, useState, useCallback } from "react";
import { api, type Product } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Pagination } from "@/components/ui/Pagination";
import { Toast } from "@/components/ui/Toast";
import { Plus, Pencil, Trash2, Package } from "lucide-react";

const LIMIT = 20;
const empty = { name: "", sku: "", price: "", quantity: "" };

export default function ProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.products.list({ skip: (page - 1) * LIMIT, limit: LIMIT, search: search || undefined });
      setItems(data.items);
      setTotal(data.total);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setFormError(null); setShowForm(true); };
  const openEdit = (p: Product) => { setEditing(p); setForm({ name: p.name, sku: p.sku, price: p.price, quantity: String(p.quantity) }); setFormError(null); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        await api.products.update(editing.id, { name: form.name, price: form.price, quantity: Number(form.quantity) });
        setToast({ msg: "Product updated successfully", type: "success" });
      } else {
        await api.products.create({ name: form.name, sku: form.sku, price: form.price, quantity: Number(form.quantity) });
        setToast({ msg: "Product created successfully", type: "success" });
      }
      setShowForm(false);
      load();
    } catch (e: unknown) {
      setFormError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.products.delete(id);
      setToast({ msg: "Product deleted", type: "success" });
      load();
    } catch (e: unknown) {
      setToast({ msg: e instanceof Error ? e.message : "Error", type: "error" });
    }
  };

  return (
    <div className="p-8 space-y-6">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} product{total !== 1 ? "s" : ""} total</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 shadow-sm shadow-blue-200 transition-colors">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <input
        className="w-full max-w-sm rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        placeholder="Search by name or SKU…"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      {error && <ErrorBanner message={error} />}
      {loading ? <Spinner /> : (
        <>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider border-b border-gray-100">
                <tr>
                  {["Name", "SKU", "Price", "Stock", "Actions"].map((h) => (
                    <th key={h} className="py-3 px-5 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr><td colSpan={5} className="py-12 text-center text-gray-400">
                    <Package className="h-10 w-10 mx-auto mb-2 text-gray-200" />
                    No products found
                  </td></tr>
                )}
                {items.map((p) => (
                  <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-gray-800">{p.name}</td>
                    <td className="py-3.5 px-5">
                      <span className="font-mono text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-md">{p.sku}</span>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-gray-700">${p.price}</td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        p.quantity === 0
                          ? "bg-red-100 text-red-700 ring-1 ring-red-200"
                          : p.quantity <= 5
                          ? "bg-amber-100 text-amber-700 ring-1 ring-amber-200"
                          : "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                      }`}>
                        {p.quantity === 0 ? "Out of stock" : `${p.quantity} in stock`}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openEdit(p)} className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors">
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <span className="text-gray-200">|</span>
                        <button onClick={() => handleDelete(p.id)} className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-700 transition-colors">
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={page} total={total} limit={LIMIT} onChange={setPage} />
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">{editing ? "Edit Product" : "New Product"}</h2>
              <p className="text-sm text-gray-400 mt-0.5">{editing ? "Update product details" : "Fill in the details below"}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</label>
                <input required className="input mt-1" placeholder="e.g. Wireless Mouse" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">SKU</label>
                <input required disabled={!!editing} className="input mt-1 disabled:bg-gray-50 disabled:text-gray-400" placeholder="e.g. MOUSE-001" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Price ($)</label>
                  <input required type="number" step="0.01" min="0.01" className="input mt-1" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Quantity</label>
                  <input required type="number" min="0" className="input mt-1" placeholder="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
              </div>
              {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  {submitting ? "Saving…" : "Save Product"}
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
