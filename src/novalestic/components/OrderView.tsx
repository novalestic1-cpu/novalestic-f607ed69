import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";

// Delivery charges confirmed by the owner: Rs. 250 for cash on delivery,
// Rs. 100 when the customer pays in advance. Delivery takes 4–5 working days.
const DELIVERY_FEE_COD_PKR = 250;
const DELIVERY_FEE_PREPAID_PKR = 100;

type DeliveryMethod = "cod" | "prepaid";

interface OrderLine {
  title: string;
  detail: string;
  quantity: number;
  pricePKR: number;
  image: string;
}

interface PlacedOrder {
  orderNumber: string;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number | null;
  hasUnpricedItems: boolean;
  deliveryMethod: DeliveryMethod;
  name: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
}

interface OrderForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  deliveryMethod: DeliveryMethod;
}

type FormErrors = Partial<Record<"name" | "phone" | "address" | "city", string>>;

const normalizePhone = (raw: string) => raw.replace(/[\s-]/g, "");

const isValidPakistaniMobile = (raw: string) => /^03\d{9}$/.test(normalizePhone(raw));

const inputClassName =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors";
const labelClassName = "block text-sm font-medium text-foreground mb-2";

export const OrderView: React.FC = () => {
  const { cart, cartTotal, cartCount, formatPrice, navigateTo, clearCart } = useShop();

  const [form, setForm] = useState<OrderForm>({
    name: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
    deliveryMethod: "cod",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const deliveryFee =
    form.deliveryMethod === "cod" ? DELIVERY_FEE_COD_PKR : DELIVERY_FEE_PREPAID_PKR;
  const hasUnpricedItems = cart.some((item) => item.product.pricePKR <= 0);
  const orderTotal = cartTotal + deliveryFee;

  const lines: OrderLine[] = cart.map((item) => ({
    title: item.product.title,
    detail: [item.selectedMetal, item.ringSize].filter(Boolean).join(" · "),
    quantity: item.quantity,
    pricePKR: item.product.pricePKR,
    image: item.product.image,
  }));

  const setTextField = (
    key: "name" | "phone" | "address" | "city" | "notes",
    value: string,
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as keyof FormErrors];
      return next;
    });
  };

  const setDeliveryMethod = (value: DeliveryMethod) =>
    setForm((prev) => ({ ...prev, deliveryMethod: value }));

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.phone.trim()) {
      next.phone = "Please enter your phone number.";
    } else if (!isValidPakistaniMobile(form.phone)) {
      next.phone = "Please enter a valid Pakistani mobile number, e.g. 0301 9653550.";
    }
    if (!form.address.trim()) next.address = "Please enter your delivery address.";
    if (!form.city.trim()) next.city = "Please enter your city.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitOrder = async () => {
    if (submitting) return;
    setSaveFailed(false);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const snapshot: Omit<PlacedOrder, "orderNumber"> = {
        lines,
        subtotal: cartTotal,
        deliveryFee,
        total: hasUnpricedItems ? null : orderTotal,
        hasUnpricedItems,
        deliveryMethod: form.deliveryMethod,
        name: form.name.trim(),
        phone: normalizePhone(form.phone),
        address: form.address.trim(),
        city: form.city.trim(),
        notes: form.notes.trim(),
      };
      const { data, error } = await supabase
        .from("orders")
        .insert({
          customer_name: snapshot.name,
          phone: snapshot.phone,
          address: snapshot.address,
          city: snapshot.city,
          delivery_method: snapshot.deliveryMethod,
          items: lines.map((line) => ({
            title: line.title,
            qty: line.quantity,
            price_pkr: line.pricePKR,
            image_url: line.image,
          })),
          subtotal: snapshot.subtotal,
          delivery_fee: snapshot.deliveryFee,
          total: snapshot.total,
          notes: snapshot.notes || null,
        })
        .select("order_number")
        .single();
      if (error || !data?.order_number) throw error ?? new Error("Order was not saved.");
      setPlaced({ ...snapshot, orderNumber: data.order_number });
      clearCart();
    } catch {
      // The order is not lost: the buyer can try again — the form keeps
      // everything they typed. No WhatsApp step is part of ordering.
      setSaveFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submitOrder();
  };

  // ---- Confirmation screen (order saved on the website) ----
  if (placed) {
    return (
      <main className="w-full bg-background min-h-screen pt-32 pb-24">
        <div className="shell max-w-2xl">
          <section className="rounded-[1.5rem] bg-card shadow-soft px-6 py-12 sm:px-12">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-emerald flex items-center justify-center mx-auto mb-6 text-emerald-foreground">
                <Check className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="eyebrow mb-3">Thank you</p>
              <h1 className="font-serif-luxury text-4xl sm:text-5xl text-foreground tracking-tight">
                Order placed!
              </h1>
              <p className="text-sm text-muted-foreground mt-4 max-w-md mx-auto leading-relaxed">
                Your order has been placed on our website. We will confirm your order on
                WhatsApp or by phone shortly.
              </p>
              <div className="mt-8 rounded-2xl border border-border bg-background px-6 py-5">
                <p className="text-xs text-muted-foreground tracking-wider uppercase">
                  Your order number
                </p>
                <p className="font-serif-luxury text-3xl sm:text-4xl text-foreground mt-2 tabular-nums">
                  {placed.orderNumber}
                </p>
                <p className="text-sm text-muted-foreground mt-3">
                  Please keep this number for your reference.
                </p>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="font-serif-luxury text-2xl text-foreground mb-4">Order summary</h2>
              <div className="divide-y divide-border border-y border-border">
                {placed.lines.map((line, index) => (
                  <div key={`${line.title}-${index}`} className="py-4 flex gap-4">
                    {line.image ? (
                      <img
                        alt={line.title}
                        src={line.image}
                        loading="lazy"
                        className="w-16 h-20 rounded-xl object-cover bg-secondary shrink-0"
                      />
                    ) : (
                      <span
                        className="w-16 h-20 rounded-xl bg-secondary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-serif-luxury text-base text-foreground leading-snug">
                        {line.title}
                      </p>
                      {line.detail && (
                        <p className="text-xs text-muted-foreground mt-1">{line.detail}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Quantity: {line.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-foreground tabular-nums shrink-0">
                      {line.pricePKR > 0
                        ? formatPrice(line.pricePKR * line.quantity)
                        : "Price on enquiry"}
                    </p>
                  </div>
                ))}
              </div>
              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <dt>
                    {placed.hasUnpricedItems
                      ? "Merchandise pricing"
                      : `Subtotal (${placed.lines.reduce((n, l) => n + l.quantity, 0)} ${placed.lines.reduce((n, l) => n + l.quantity, 0) === 1 ? "item" : "items"})`}
                  </dt>
                  <dd className="text-foreground tabular-nums">
                    {placed.hasUnpricedItems ? "To be confirmed" : formatPrice(placed.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <dt>
                    Delivery —{" "}
                    {placed.deliveryMethod === "cod" ? "Cash on Delivery" : "Prepaid"} (4–5 working
                    days)
                  </dt>
                  <dd className="text-foreground tabular-nums">
                    {formatPrice(placed.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-4 border-t border-border text-lg font-serif-luxury text-foreground">
                  <dt>Total</dt>
                  <dd className="tabular-nums">
                    {placed.hasUnpricedItems
                      ? "To be confirmed"
                      : formatPrice(placed.total ?? 0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground pt-2">
                  <dt>Name</dt>
                  <dd className="text-foreground text-right">{placed.name}</dd>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <dt>Phone</dt>
                  <dd className="text-foreground tabular-nums">{placed.phone}</dd>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <dt>Address</dt>
                  <dd className="text-foreground text-right max-w-60">
                    {placed.address}, {placed.city}
                  </dd>
                </div>
                {placed.notes && (
                  <div className="flex justify-between gap-4 text-muted-foreground">
                    <dt>Notes</dt>
                    <dd className="text-foreground text-right max-w-60">{placed.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-10 rounded-2xl border border-border bg-background px-6 py-5">
              <h2 className="font-medium text-foreground text-sm mb-2">What happens next?</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our team will confirm your order on WhatsApp or by phone shortly. We confirm
                availability, final pricing and delivery timing before your order is accepted.
                Delivery takes 4–5 working days.
              </p>
              {placed.deliveryMethod === "prepaid" && (
                <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                  You chose Prepaid. Payment details will be shared with you when your order is
                  confirmed — please don’t send any payment until then.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigateTo("shop")}
              className="mt-8 mx-auto block rounded-full bg-primary text-primary-foreground px-7 py-3.5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Continue shopping
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-background min-h-screen pt-32 pb-24">
      <div className="shell max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="hover:text-foreground flex items-center gap-1 transition-colors rounded-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-foreground font-medium" aria-current="page">
            Place Order
          </span>
        </nav>

        <header className="mb-10">
          <p className="eyebrow mb-3">Checkout</p>
          <h1 className="font-serif-luxury text-4xl sm:text-6xl text-foreground tracking-tight">
            Place Your Order
          </h1>
          <p className="text-sm text-muted-foreground mt-3 max-w-xl">
            Add your delivery details below. No payment is taken online — our team will confirm
            your order on WhatsApp or by phone shortly after you place it.
          </p>
        </header>

        {cart.length === 0 ? (
          <section className="rounded-[1.5rem] bg-card shadow-soft px-6 py-16 sm:py-20 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6 text-muted-foreground">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-serif-luxury text-3xl text-foreground mb-3">Your bag is empty</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
              Browse the collection and add a piece to your bag to place an order.
            </p>
            <button
              type="button"
              onClick={() => navigateTo("shop")}
              className="rounded-full bg-primary text-primary-foreground px-7 py-3.5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Browse Jewellery
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <section
              className="lg:col-span-7 rounded-[1.5rem] bg-card shadow-soft p-6 sm:p-8"
              aria-label="Delivery details"
            >
              <h2 className="font-serif-luxury text-2xl text-foreground mb-6">Delivery details</h2>

              {saveFailed && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3.5 text-sm text-foreground leading-relaxed mb-6"
                >
                  <p className="font-medium">We couldn’t save your order just now.</p>
                  <p className="text-muted-foreground mt-1">
                    Nothing you typed is lost. Please check your connection and try again — or
                    contact us through the Contact page and we’ll take your order there.
                  </p>
                  <button
                    type="button"
                    onClick={() => void submitOrder()}
                    disabled={submitting}
                    className="mt-4 w-full rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Placing your order…" : "Try again"}
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="order-name" className={labelClassName}>
                    Full name
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setTextField("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "order-name-error" : undefined}
                    placeholder="Your full name"
                    className={inputClassName}
                  />
                  {errors.name && (
                    <p id="order-name-error" className="text-xs text-destructive mt-1.5">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="order-phone" className={labelClassName}>
                    Phone (WhatsApp number)
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(e) => setTextField("phone", e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "order-phone-error" : "order-phone-hint"
                    }
                    placeholder="0301 9653550"
                    className={inputClassName}
                  />
                  {!errors.phone && (
                    <p id="order-phone-hint" className="text-xs text-muted-foreground mt-1.5">
                      11 digits, starting with 03 — e.g. 0301 9653550
                    </p>
                  )}
                  {errors.phone && (
                    <p id="order-phone-error" className="text-xs text-destructive mt-1.5">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="order-address" className={labelClassName}>
                    Delivery address
                  </label>
                  <textarea
                    id="order-address"
                    rows={3}
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(e) => setTextField("address", e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? "order-address-error" : undefined}
                    placeholder="House, street, area"
                    className={inputClassName}
                  />
                  {errors.address && (
                    <p id="order-address-error" className="text-xs text-destructive mt-1.5">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="order-city" className={labelClassName}>
                    City
                  </label>
                  <input
                    id="order-city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => setTextField("city", e.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? "order-city-error" : undefined}
                    placeholder="e.g. Wah Cantt"
                    className={inputClassName}
                  />
                  {errors.city && (
                    <p id="order-city-error" className="text-xs text-destructive mt-1.5">
                      {errors.city}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-foreground mb-2">
                    Delivery method
                  </legend>
                  <div className="space-y-2">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors has-checked:border-foreground">
                      <input
                        type="radio"
                        name="delivery-method"
                        value="cod"
                        checked={form.deliveryMethod === "cod"}
                        onChange={() => setDeliveryMethod("cod")}
                        className="h-4 w-4 accent-current"
                      />
                      <span className="flex-1">Cash on Delivery</span>
                      <span className="tabular-nums text-muted-foreground">
                        {formatPrice(DELIVERY_FEE_COD_PKR)} delivery
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors has-checked:border-foreground">
                      <input
                        type="radio"
                        name="delivery-method"
                        value="prepaid"
                        checked={form.deliveryMethod === "prepaid"}
                        onChange={() => setDeliveryMethod("prepaid")}
                        className="h-4 w-4 accent-current"
                      />
                      <span className="flex-1">Prepaid (bank / mobile transfer)</span>
                      <span className="tabular-nums text-muted-foreground">
                        {formatPrice(DELIVERY_FEE_PREPAID_PKR)} delivery
                      </span>
                    </label>
                  </div>
                  {form.deliveryMethod === "prepaid" && (
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      Payment details will be shared with you when your order is confirmed.
                    </p>
                  )}
                </fieldset>

                <div>
                  <label htmlFor="order-notes" className={labelClassName}>
                    Notes (optional)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setTextField("notes", e.target.value)}
                    placeholder="Anything we should know about your order?"
                    className={inputClassName}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-primary text-primary-foreground py-4 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? "Placing your order…" : "Place Order"}
                </button>
                <p className="text-xs text-muted-foreground leading-relaxed text-center">
                  No payment is taken online. Our team confirms your order shortly after you
                  place it.
                </p>
              </form>
            </section>

            <aside
              className="lg:col-span-5 lg:sticky lg:top-32 rounded-[1.5rem] bg-card shadow-soft p-6 sm:p-8 space-y-5"
              aria-label="Order summary"
            >
              <h2 className="font-serif-luxury text-2xl text-foreground">Order Summary</h2>
              <div className="divide-y divide-border border-y border-border">
                {lines.map((line, index) => (
                  <div key={`${line.title}-${index}`} className="py-4 flex gap-4">
                    {line.image ? (
                      <img
                        alt={line.title}
                        src={line.image}
                        loading="lazy"
                        className="w-16 h-20 rounded-xl object-cover bg-secondary shrink-0"
                      />
                    ) : (
                      <span
                        className="w-16 h-20 rounded-xl bg-secondary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-serif-luxury text-base text-foreground leading-snug">
                        {line.title}
                      </p>
                      {line.detail && (
                        <p className="text-xs text-muted-foreground mt-1">{line.detail}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Quantity: {line.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-foreground tabular-nums shrink-0">
                      {line.pricePKR > 0
                        ? formatPrice(line.pricePKR * line.quantity)
                        : "Price on enquiry"}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between gap-4 text-sm text-muted-foreground">
                <span>
                  {hasUnpricedItems
                    ? "Merchandise pricing"
                    : `Subtotal (${cartCount} ${cartCount === 1 ? "item" : "items"})`}
                </span>
                <span className="text-foreground tabular-nums">
                  {hasUnpricedItems ? "To be confirmed" : formatPrice(cartTotal)}
                </span>
              </div>
              <div className="flex justify-between gap-4 text-sm text-muted-foreground">
                <span>Delivery (4–5 working days)</span>
                <span className="text-foreground tabular-nums">{formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between gap-4 pt-5 border-t border-border text-lg font-serif-luxury text-foreground">
                <span>Total</span>
                <span className="tabular-nums">
                  {hasUnpricedItems ? "To be confirmed" : formatPrice(orderTotal)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Final availability and delivery timing are confirmed by our team shortly after
                you place your order.
              </p>
              <button
                type="button"
                onClick={() => navigateTo("cart")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors rounded-sm"
              >
                ← Back to cart
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
