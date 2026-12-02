import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Package } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

export type OrderStatus =
  | "new"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

const STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const statusLabel = (s: string) => STATUSES.find((x) => x.value === s)?.label ?? s;

const statusBadgeClass = (s: string) => {
  switch (s) {
    case "confirmed":
      return "bg-emerald/10 text-emerald";
    case "delivered":
      return "bg-emerald text-emerald-foreground";
    case "cancelled":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-secondary text-foreground";
  }
};

interface OrderItem {
  title: string;
  qty: number;
  price_pkr: number;
  image_url: string;
}

const orderItems = (order: OrderRow): OrderItem[] => {
  if (!Array.isArray(order.items)) return [];
  return (order.items as unknown[]).map((raw) => {
    const item = (raw ?? {}) as Partial<OrderItem>;
    return {
      title: typeof item.title === "string" ? item.title : "Item",
      qty: typeof item.qty === "number" ? item.qty : 1,
      price_pkr: typeof item.price_pkr === "number" ? item.price_pkr : 0,
      image_url: typeof item.image_url === "string" ? item.image_url : "",
    };
  });
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const formatPrice = (pkr: number) => `Rs. ${pkr.toLocaleString("en-PK")}`;

export function OrdersManager() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [setupMissing, setSetupMissing] = useState(false);
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const load = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      // Most likely the orders table has not been created yet (see
      // hidden_files/orders-table.sql). Show that plainly instead of crashing.
      setSetupMissing(true);
      setOrders([]);
      return;
    }
    setSetupMissing(false);
    setOrders(data ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const changeStatus = async (order: OrderRow, status: OrderStatus) => {
    if (order.status === status) return;
    setSavingStatus(true);
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    setSavingStatus(false);
    if (error) {
      toast.error("Couldn't update the order status");
      return;
    }
    toast.success(`Order ${order.order_number} marked ${statusLabel(status)}`);
    setOrders((prev) => prev?.map((o) => (o.id === order.id ? { ...o, status } : o)) ?? null);
    setSelected((prev) => (prev && prev.id === order.id ? { ...prev, status } : prev));
  };

  if (selected) {
    const items = orderItems(selected);
    const itemCount = items.reduce((n, i) => n + i.qty, 0);
    return (
      <div>
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="text-sm text-muted-foreground mb-4"
        >
          ← Back to orders
        </button>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-serif-luxury text-3xl text-foreground">{selected.order_number}</h1>
            <p className="text-sm text-muted-foreground">
              Placed {formatDate(selected.created_at)} · {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadgeClass(selected.status)}`}
          >
            {statusLabel(selected.status)}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-card shadow-soft p-6 space-y-5">
            <div>
              <h2 className="font-serif-luxury text-xl text-foreground mb-3">Customer</h2>
              <p className="text-sm font-medium text-foreground">{selected.customer_name}</p>
              <p className="text-sm text-muted-foreground mt-1">
                <a href={`tel:${selected.phone}`} className="hover:text-foreground">
                  {selected.phone}
                </a>
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {selected.address}, {selected.city}
              </p>
              {selected.notes && (
                <p className="text-sm text-muted-foreground mt-3">
                  <span className="text-foreground font-medium">Notes: </span>
                  {selected.notes}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="order-status" className="block text-sm font-medium text-foreground mb-2">
                Order status
              </label>
              <select
                id="order-status"
                value={selected.status}
                disabled={savingStatus}
                onChange={(e) => void changeStatus(selected, e.target.value as OrderStatus)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            {selected.delivery_method === "prepaid" && (
              <p className="text-sm text-muted-foreground leading-relaxed rounded-xl border border-border bg-background px-4 py-3">
                Prepaid order — payment details will be shared with the customer when the order
                is confirmed. No payment account details are on file yet.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-card shadow-soft p-6 space-y-5">
            <h2 className="font-serif-luxury text-xl text-foreground">Items</h2>
            <ul className="divide-y divide-border border-y border-border">
              {items.map((item, index) => (
                <li key={`${item.title}-${index}`} className="py-3 flex gap-3 items-center">
                  <div className="w-12 h-14 rounded-lg bg-secondary overflow-hidden shrink-0">
                    {item.image_url && (
                      <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.qty} ·{" "}
                      {item.price_pkr > 0 ? formatPrice(item.price_pkr) : "Price on enquiry"} each
                    </p>
                  </div>
                  <p className="text-sm font-medium text-foreground tabular-nums shrink-0">
                    {item.price_pkr > 0
                      ? formatPrice(item.price_pkr * item.qty)
                      : "To be confirmed"}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4 text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="text-foreground tabular-nums">
                  {selected.total === null ? "To be confirmed" : formatPrice(selected.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 text-muted-foreground">
                <dt>
                  Delivery —{" "}
                  {selected.delivery_method === "cod" ? "Cash on Delivery" : "Prepaid"}
                </dt>
                <dd className="text-foreground tabular-nums">
                  {formatPrice(selected.delivery_fee)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-3 border-t border-border text-base font-medium text-foreground">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  {selected.total === null ? "To be confirmed" : formatPrice(selected.total)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif-luxury text-3xl text-foreground">Orders</h1>
          <p className="text-sm text-muted-foreground">
            {orders?.length ?? 0} {orders?.length === 1 ? "order" : "orders"} · newest first
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {setupMissing && (
        <div className="rounded-2xl border border-border bg-card shadow-soft p-6 mb-6">
          <p className="font-medium text-foreground">Orders aren’t set up yet.</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            The orders table has not been created in Supabase yet. Ask the developer to run
            hidden_files/orders-table.sql in the Supabase SQL Editor — new orders will appear
            here after that.
          </p>
        </div>
      )}

      {orders === null ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading…
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <Package className="w-8 h-8 text-muted-foreground mx-auto mb-4" aria-hidden="true" />
          <p className="text-muted-foreground">No orders yet.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Orders placed on the website will show up here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const items = orderItems(o);
            const itemCount = items.reduce((n, i) => n + i.qty, 0);
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => setSelected(o)}
                  className="w-full text-left flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-2xl bg-card shadow-soft p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">
                      {o.order_number}
                      <span className="text-muted-foreground font-normal">
                        {" "}
                        · {formatDate(o.created_at)}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground mt-0.5 truncate">
                      {o.customer_name} · {o.phone} · {o.city}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                      {o.delivery_method === "cod" ? "Cash on Delivery" : "Prepaid"}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-foreground tabular-nums shrink-0">
                    {o.total === null ? "To be confirmed" : formatPrice(o.total)}
                  </p>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${statusBadgeClass(o.status)}`}
                  >
                    {statusLabel(o.status)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
