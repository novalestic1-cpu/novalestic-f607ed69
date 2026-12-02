import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ImagePlus, Pencil, Plus, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { AnalyticsPanel } from "./AnalyticsPanel";
import { OrdersManager } from "./OrdersManager";
import { DEFAULT_SETTINGS, type ProductRow, type SiteSettings } from "../data/publishedProducts";

const CATEGORIES = [
  { value: "rings", label: "Rings" },
  { value: "earrings", label: "Earrings" },
  { value: "necklaces", label: "Necklaces" },
  { value: "bangles-bracelets", label: "Bangles & Bracelets" },
];
const categoryLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;

type Draft = Omit<ProductRow, "id" | "created_at" | "updated_at"> & { id?: string };

const emptyDraft = (): Draft => ({
  title: "",
  category: "rings",
  price_pkr: 0,
  hallmark_badge: "",
  metal: "",
  available_metals: [],
  carat: "",
  origin: "",
  cut: "",
  clarity: "",
  dimensions: "",
  tag: "",
  short_desc: "",
  description: "",
  image_url: "",
  try_on_image_url: "",
  in_stock: true,
  featured: false,
  published: true,
  sort_order: 0,
});

export function AdminDashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<"products" | "orders" | "analytics" | "settings">("products");
  const [newOrders, setNewOrders] = useState(0);

  // Badge count for unconfirmed orders. Fails silently (count stays 0) if the
  // orders table has not been created yet.
  useEffect(() => {
    let active = true;
    void (async () => {
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "new");
      if (active) setNewOrders(count ?? 0);
    })();
    return () => {
      active = false;
    };
  }, [tab]);
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center gap-3 justify-between">
          <div>
            <p className="eyebrow">Novalestic Admin</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href="/" target="_blank" rel="noreferrer">View shop</a>
            </Button>
            <Button variant="ghost" size="sm" onClick={onSignOut}>Sign out</Button>
          </div>
        </div>
        <nav className="max-w-5xl mx-auto px-4 flex gap-6">
          {(["products", "orders", "analytics", "settings"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-3 text-sm border-b-2 transition-colors flex items-center ${
                tab === t ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground"
              }`}
            >
              {t === "products"
                ? "Products"
                : t === "orders"
                  ? "Orders"
                  : t === "analytics"
                    ? "Analytics"
                    : "Shop details"}
              {t === "orders" && newOrders > 0 && (
                <span
                  aria-label={`${newOrders} new orders`}
                  className="ml-1.5 inline-flex min-w-5 h-5 px-1 rounded-full bg-emerald text-emerald-foreground text-[10px] font-semibold items-center justify-center"
                >
                  {newOrders}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {tab === "products" ? (
          <ProductsManager />
        ) : tab === "orders" ? (
          <OrdersManager />
        ) : tab === "analytics" ? (
          <AnalyticsPanel />
        ) : (
          <SettingsManager />
        )}
      </main>
    </div>
  );
}

function ProductsManager() {
  const [items, setItems] = useState<ProductRow[] | null>(null);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) toast.error("Couldn't load products");
    setItems(data ?? []);
  };
  useEffect(() => {
    void load();
  }, []);

  const quickUpdate = async (id: string, patch: Partial<ProductRow>) => {
    const { error } = await supabase.from("products").update(patch).eq("id", id);
    if (error) {
      toast.error("Couldn't save");
      return;
    }
    setItems((prev) => prev?.map((p) => (p.id === id ? { ...p, ...patch } : p)) ?? null);
  };

  const remove = async (p: ProductRow) => {
    if (!window.confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) {
      toast.error("Couldn't delete");
      return;
    }
    toast.success("Product deleted");
    setItems((prev) => prev?.filter((x) => x.id !== p.id) ?? null);
  };

  if (editing)
    return (
      <ProductForm
        initial={editing}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          void load();
        }}
      />
    );

  const shown = (items ?? []).filter((p) => filter === "all" || p.category === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif-luxury text-3xl text-foreground">Products</h1>
          <p className="text-sm text-muted-foreground">{items?.length ?? 0} items in your shop</p>
        </div>
        <Button onClick={() => setEditing(emptyDraft())}>
          <Plus className="w-4 h-4" /> Add product
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {[{ value: "all", label: "All" }, ...CATEGORIES].map((c) => (
          <button
            key={c.value}
            onClick={() => setFilter(c.value)}
            className={`px-3 py-1.5 rounded-full text-xs border ${
              filter === c.value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {items === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground mb-4">No products yet.</p>
          <Button onClick={() => setEditing(emptyDraft())}>
            <Plus className="w-4 h-4" /> Add your first product
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id} className="flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-2xl bg-card shadow-soft p-3">
              <div className="w-20 h-20 rounded-xl bg-secondary overflow-hidden shrink-0">
                {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{p.title || "Untitled"}</p>
                <p className="text-xs text-muted-foreground">
                  {categoryLabel(p.category)} · {p.price_pkr > 0 ? `Rs. ${p.price_pkr.toLocaleString("en-PK")}` : "Price on enquiry"}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px]">
                  {!p.published && <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Hidden</span>}
                  {!p.in_stock && <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">Sold out</span>}
                  {p.featured && <span className="px-2 py-0.5 rounded-full bg-secondary text-foreground">Featured</span>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  title={p.published ? "Hide from shop" : "Show in shop"}
                  onClick={() => quickUpdate(p.id, { published: !p.published })}
                >
                  {p.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                  <Pencil className="w-4 h-4" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => remove(p)} title="Delete">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ProductForm({ initial, onCancel, onSaved }: { initial: Draft; onCancel: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [metalsText, setMetalsText] = useState(initial.available_metals.join(", "));
  const [uploading, setUploading] = useState(false);
  const [uploadingTryOn, setUploadingTryOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { data, error: urlErr } = await supabase.storage
        .from("product-images")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (urlErr || !data) throw urlErr;
      set("image_url", data.signedUrl);
    } catch {
      toast.error("Photo upload failed. Try a smaller image (under 10 MB).");
    } finally {
      setUploading(false);
    }
  };

  const uploadTryOn = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Choose an image file, preferably a transparent PNG or WebP."); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("Please choose an image under 10 MB."); return; }
    setUploadingTryOn(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = "try-on/" + crypto.randomUUID() + "." + ext;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data, error: urlError } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (urlError || !data) throw urlError ?? new Error("Could not create image URL");
      set("try_on_image_url", data.signedUrl);
      toast.success("Live try-on image uploaded");
    } catch { toast.error("Try-on image upload failed. Check the product-images storage bucket and try again."); }
    finally { setUploadingTryOn(false); }
  };

  const save = async () => {
    if (!d.title.trim()) {
      toast.error("Please add a product name");
      return;
    }
    setSaving(true);
    const metals = metalsText.split(",").map((m) => m.trim()).filter(Boolean);
    const { id, ...rest } = d;
    const payload = { ...rest, available_metals: metals, metal: d.metal || metals[0] || "" };
    const { error } = id
      ? await supabase.from("products").update(payload).eq("id", id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) {
      toast.error("Couldn't save the product");
      return;
    }
    toast.success(id ? "Product updated" : "Product added");
    onSaved();
  };

  return (
    <div className="max-w-2xl">
      <button onClick={onCancel} className="text-sm text-muted-foreground mb-4">← Back to products</button>
      <h1 className="font-serif-luxury text-3xl text-foreground mb-6">{d.id ? "Edit product" : "Add product"}</h1>

      <div className="space-y-6 rounded-2xl bg-card shadow-soft p-6">
        <Field label="Photo">
          <label className="flex items-center gap-4 cursor-pointer">
            <div className="w-28 h-28 rounded-xl bg-secondary overflow-hidden flex items-center justify-center">
              {uploading ? (
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              ) : d.image_url ? (
                <img src={d.image_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <ImagePlus className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <span className="text-sm text-foreground underline">{d.image_url ? "Change photo" : "Upload photo"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
          </label>
        </Field>

        <Field
          label="Live camera try-on image"
          hint="Upload a full necklace image with a transparent background (PNG/WebP). This exact image will appear on the live camera. Keep the normal product photo separate."
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-36 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary">
              {uploadingTryOn ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : d.try_on_image_url ? <img src={d.try_on_image_url} alt="Live try-on necklace overlay preview" className="h-full w-full object-contain" /> : <span className="px-2 text-center text-xs text-muted-foreground">No overlay image</span>}
            </div>
            <div className="flex flex-col items-start gap-2">
              <label className="cursor-pointer rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">
                {d.try_on_image_url ? "Replace try-on image" : "Upload try-on image"}
                <input type="file" accept="image/png,image/webp,image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void uploadTryOn(file); e.currentTarget.value = ""; }} />
              </label>
              {d.try_on_image_url && <Button type="button" variant="ghost" size="sm" onClick={() => set("try_on_image_url", "")}>Remove try-on image</Button>}
            </div>
          </div>
        </Field>

        <Field label="Product name">
          <Input value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Emerald Halo Ring" />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Category">
            <select
              value={d.category}
              onChange={(e) => set("category", e.target.value)}
              className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Price (Rs.)" hint="Leave 0 to show “Price on enquiry”">
            <Input
              type="number"
              min={0}
              value={d.price_pkr}
              onChange={(e) => set("price_pkr", Math.max(0, Number(e.target.value) || 0))}
            />
          </Field>
        </div>

        <Field label="Short description" hint="One line shown on the product card">
          <Input value={d.short_desc} onChange={(e) => set("short_desc", e.target.value)} />
        </Field>
        <Field label="Full description">
          <Textarea rows={5} value={d.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="Metal options" hint="Separate with commas, e.g. 18K Yellow Gold, 18K White Gold">
          <Input value={metalsText} onChange={(e) => setMetalsText(e.target.value)} />
        </Field>

        <div className="grid sm:grid-cols-3 gap-4">
          <ToggleRow label="Show in shop" checked={d.published} onChange={(v) => set("published", v)} />
          <ToggleRow label="In stock" checked={d.in_stock} onChange={(v) => set("in_stock", v)} />
          <ToggleRow label="Featured" checked={d.featured} onChange={(v) => set("featured", v)} />
        </div>

        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer text-sm font-medium text-foreground">More details (optional)</summary>
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <Field label="Gemstone / carat"><Input value={d.carat} onChange={(e) => set("carat", e.target.value)} /></Field>
            <Field label="Origin"><Input value={d.origin} onChange={(e) => set("origin", e.target.value)} /></Field>
            <Field label="Cut"><Input value={d.cut} onChange={(e) => set("cut", e.target.value)} /></Field>
            <Field label="Clarity"><Input value={d.clarity} onChange={(e) => set("clarity", e.target.value)} /></Field>
            <Field label="Size / dimensions"><Input value={d.dimensions} onChange={(e) => set("dimensions", e.target.value)} /></Field>
            <Field label="Hallmark"><Input value={d.hallmark_badge} onChange={(e) => set("hallmark_badge", e.target.value)} /></Field>
            <Field label="Label" hint="e.g. New, Bestseller"><Input value={d.tag} onChange={(e) => set("tag", e.target.value)} /></Field>
            <Field label="Display order" hint="Lower numbers show first">
              <Input type="number" value={d.sort_order} onChange={(e) => set("sort_order", Number(e.target.value) || 0)} />
            </Field>
          </div>
        </details>

        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={save} disabled={saving || uploading || uploadingTryOn}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save product
          </Button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function SettingsManager() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    void supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => setS(data ?? DEFAULT_SETTINGS));
  }, []);
  if (!s) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const set = (k: keyof SiteSettings, v: string) => setS({ ...s, [k]: v });

  const save = async () => {
    setSaving(true);
    const { id: _id, updated_at: _u, ...rest } = s;
    const { error } = await supabase
      .from("site_settings")
      .update({ ...rest, whatsapp_number: rest.whatsapp_number.replace(/\D/g, "") })
      .eq("id", 1);
    setSaving(false);
    if (error) toast.error("Couldn't save");
    else toast.success("Shop details saved");
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif-luxury text-3xl text-foreground mb-2">Shop details</h1>
      <p className="text-sm text-muted-foreground mb-6">These appear across your website and in WhatsApp enquiries.</p>
      <div className="space-y-5 rounded-2xl bg-card shadow-soft p-6">
        <Field label="Top banner text">
          <Input value={s.announcement} onChange={(e) => set("announcement", e.target.value)} />
        </Field>
        <Field label="WhatsApp number (with country code)" hint="Customers' enquiries go here, e.g. 923019653550">
          <Input value={s.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} />
        </Field>
        <Field label="WhatsApp number as shown on the site">
          <Input value={s.whatsapp_display} onChange={(e) => set("whatsapp_display", e.target.value)} />
        </Field>
        <Field label="Email">
          <Input value={s.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Address">
          <Input value={s.address} onChange={(e) => set("address", e.target.value)} />
        </Field>
        <div className="flex justify-end">
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save
          </Button>
        </div>
      </div>
    </div>
  );
}
