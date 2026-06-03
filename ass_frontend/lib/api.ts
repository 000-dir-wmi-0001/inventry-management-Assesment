const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail ?? "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export type Product = { id: number; name: string; sku: string; price: string; quantity: number };
export type Customer = { id: number; full_name: string; email: string; phone?: string };
export type OrderItem = { id: number; product_id: number; quantity: number; unit_price: string; product: Product };
export type Order = { id: number; customer_id: number; total_amount: string; created_at: string; customer: Customer; items: OrderItem[] };
export type DashboardStats = { total_products: number; total_customers: number; total_orders: number; low_stock_products: Product[] };
export type Paginated<T> = { items: T[]; total: number };

// Products
export const api = {
  products: {
    list: (params?: { skip?: number; limit?: number; search?: string }) => {
      const p = new URLSearchParams();
      if (params?.skip !== undefined) p.set("skip", String(params.skip));
      if (params?.limit !== undefined) p.set("limit", String(params.limit));
      if (params?.search) p.set("search", params.search);
      return request<Paginated<Product>>(`/products?${p}`);
    },
    get: (id: number) => request<Product>(`/products/${id}`),
    create: (data: Omit<Product, "id">) => request<Product>("/products", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Omit<Product, "id" | "sku">>) =>
      request<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/products/${id}`, { method: "DELETE" }),
  },
  customers: {
    list: (params?: { skip?: number; limit?: number; search?: string }) => {
      const p = new URLSearchParams();
      if (params?.skip !== undefined) p.set("skip", String(params.skip));
      if (params?.limit !== undefined) p.set("limit", String(params.limit));
      if (params?.search) p.set("search", params.search);
      return request<Paginated<Customer>>(`/customers?${p}`);
    },
    get: (id: number) => request<Customer>(`/customers/${id}`),
    create: (data: Omit<Customer, "id">) => request<Customer>("/customers", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/customers/${id}`, { method: "DELETE" }),
  },
  orders: {
    list: (params?: { skip?: number; limit?: number }) => {
      const p = new URLSearchParams();
      if (params?.skip !== undefined) p.set("skip", String(params.skip));
      if (params?.limit !== undefined) p.set("limit", String(params.limit));
      return request<Paginated<Order>>(`/orders?${p}`);
    },
    get: (id: number) => request<Order>(`/orders/${id}`),
    create: (data: { customer_id: number; items: { product_id: number; quantity: number }[] }) =>
      request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/orders/${id}`, { method: "DELETE" }),
  },
  dashboard: {
    stats: () => request<DashboardStats>("/dashboard"),
  },
};
