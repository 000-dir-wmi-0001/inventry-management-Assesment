"use client";
import { useEffect, useState, useCallback } from "react";
import { api, type Customer } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Pagination } from "@/components/ui/Pagination";
import { Toast } from "@/components/ui/Toast";
import { Plus, Trash2, Users } from "lucide-react";

const LIMIT = 20;
const empty = { full_name: "", email: "", phone: "" };

export default function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.customers.list({ skip: (page - 1) * LIMIT, limit: LIMIT, search: search || undefined });
      setItems(data.items);
      setTotal(data.total);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await api.customers.create(form);
      setToast({ msg: "Customer created successfully", type: "success" });
      setShowForm(false);
      setForm(empty);
      load();
    } catch (e: unknown) {
      setFormError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this customer?")) return;
    try {
      await api.customers.delete(id);
      setToast({ msg: "Customer deleted", type: "success" });
      load();
    } catch (e: unknown) {
      setToast({ msg: e instanceof Error ? e.message : "Error", type: "error" });
    }
  };

  const initials = (name: string) => name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="p-8 space-y-6">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} customer{total !== 1 ? "s" : ""} total</p>
        </div>
        <button onClick={() => { setForm(empty); setFormError(null); setShowForm(true); }} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 shadow-sm shadow-violet-200 transition-colors">
          <Plus className="h-4 w-4" /> Add Customer
        </button>
      </div>

      <input
        className="w-full max-w-sm rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm shadow-sm outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
        placeholder="Search by name or email…"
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
                  {["Customer", "Email", "Phone", "Actions"].map((h) => (
                    <th key={h} className="py-3 px-5 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr><td colSpan={4} className="py-12 text-center text-gray-400">
                    <Users className="h-10 w-10 mx-auto mb-2 text-gray-200" />
                    No customers found
                  </td></tr>
                )}
                {items.map((c) => (
                  <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                          {initials(c.full_name)}
                        </div>
                        <span className="font-semibold text-gray-800">{c.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-gray-500">{c.email}</td>
                    <td className="py-3.5 px-5 text-gray-400">{c.phone ?? <span className="italic text-gray-300">—</span>}</td>
                    <td className="py-3.5 px-5">
                      <button onClick={() => handleDelete(c.id)} className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-700 transition-colors">
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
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
              <h2 className="text-lg font-bold text-gray-900">New Customer</h2>
              <p className="text-sm text-gray-400 mt-0.5">Fill in the customer details below</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Full Name</label>
                <input required className="input mt-1" placeholder="e.g. Alice Johnson" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</label>
                <input required type="email" className="input mt-1" placeholder="e.g. alice@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone <span className="normal-case text-gray-300">(optional)</span></label>
                <input className="input mt-1" placeholder="e.g. +1-555-0101" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 rounded-xl bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition-colors">
                  {submitting ? "Saving…" : "Save Customer"}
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
